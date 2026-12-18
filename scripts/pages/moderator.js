import { siteIconMarkup } from '../site-icons.js?v=20261122-moderator-contacts';

const DEFAULT_MODERATION_ENDPOINT = 'https://api.spincresta.com/api/moderation-reviews';
const DEFAULT_ARTICLE_MODERATION_ENDPOINT = 'https://api.spincresta.com/api/moderation-article-comments';
const DEFAULT_USERS_ENDPOINT = 'https://api.spincresta.com/api/moderation-users';
const STATUSES = ['pending', 'approved', 'rejected'];
const USERS_PAGE_SIZE = 100;

const waitForAccount = () => {
  if (window.SpinCrestaAccount) return Promise.resolve(window.SpinCrestaAccount);

  return new Promise(resolve => {
    const timeout = window.setTimeout(() => resolve(null), 10000);
    window.addEventListener('spincresta:account-ready', () => {
      window.clearTimeout(timeout);
      resolve(window.SpinCrestaAccount || null);
    }, { once: true });
  });
};

const formatDate = value => {
  if (!value) return '—';
  try {
    return new Intl.DateTimeFormat('en', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(value));
  } catch {
    return value;
  }
};

const createElement = (tag, className, text) => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
};

const starLabel = rating => rating
  ? `${'★'.repeat(rating)}${'☆'.repeat(5 - rating)} ${rating}/5`
  : 'No rating';

const reviewCard = (review, onModerate) => {
  const isArticle = Boolean(review.article);
  const subject = isArticle ? review.article : review.brand;
  const noun = isArticle ? (review.parentId ? 'reply' : 'comment') : 'review';
  const article = createElement('article', 'moderation-review-card');
  article.dataset.reviewId = review.id;

  const meta = createElement('div', 'moderation-review-meta');
  const brandLink = createElement('a', 'moderation-brand-link', subject.name);
  brandLink.href = isArticle && /^\/(?:articles|blog)\/[a-z0-9-]+\/$/.test(subject.path || '')
    ? subject.path + (review.parentId ? '#article-comment-' + encodeURIComponent(review.parentId) : '#article-feedback')
    : isArticle ? '/articles/' : `/brands/${review.brand.slug}/`;
  brandLink.target = '_blank';
  brandLink.rel = 'noopener';
  meta.append(brandLink);
  meta.append(createElement('span', 'moderation-status-pill', review.status));
  meta.append(createElement('span', 'moderation-rating', isArticle ? (review.parentId ? 'Article reply' : 'Article comment') : starLabel(review.rating)));

  const author = createElement('div', 'moderation-author');
  if (review.author.avatarUrl) {
    const avatar = document.createElement('img');
    avatar.src = review.author.avatarUrl;
    avatar.alt = '';
    avatar.loading = 'lazy';
    author.append(avatar);
  }
  const authorText = createElement('div');
  authorText.append(createElement('strong', '', review.author.displayName));
  authorText.append(createElement('span', '', `${review.language.toUpperCase()} · ${formatDate(review.createdAt)}`));
  author.append(authorText);

  const content = createElement('div', 'moderation-review-content');
  const editingHint = createElement(
    'p',
    'moderation-editing-hint',
    isArticle ? 'You may remove links or personal details and correct mistakes. Keep the reader’s meaning unchanged.' : 'You may remove links or personal details and correct obvious mistakes. Keep the player’s meaning unchanged.'
  );
  content.append(editingHint);

  const titleLabel = createElement('label');
  titleLabel.append(createElement('span', '', 'Public review title'));
  const titleInput = document.createElement('input');
  titleInput.type = 'text';
  titleInput.minLength = 3;
  titleInput.maxLength = 120;
  titleInput.placeholder = 'Optional title';
  titleInput.value = review.title || '';
  titleLabel.append(titleInput);
  if (!isArticle) content.append(titleLabel);

  const bodyLabel = createElement('label');
  bodyLabel.append(createElement('span', '', `Public ${noun} text`));
  const bodyTextarea = document.createElement('textarea');
  bodyTextarea.rows = 6;
  bodyTextarea.minLength = isArticle ? 3 : 20;
  bodyTextarea.maxLength = isArticle ? 3000 : 5000;
  bodyTextarea.required = true;
  bodyTextarea.value = review.body;
  bodyLabel.append(bodyTextarea);
  content.append(bodyLabel);

  const controls = createElement('div', 'moderation-review-controls');
  const label = createElement('label');
  label.append(createElement('span', '', 'Moderator note (internal)'));
  const textarea = document.createElement('textarea');
  textarea.rows = 3;
  textarea.maxLength = 1000;
  textarea.placeholder = 'Optional reason or internal note';
  textarea.value = review.moderatorNote || '';
  label.append(textarea);
  controls.append(label);

  const actions = createElement('div', 'moderation-review-actions');
  const approve = createElement('button', 'moderation-action moderation-action-approve', 'Approve');
  approve.type = 'button';
  const reject = createElement('button', 'moderation-action', 'Reject');
  reject.type = 'button';
  const deleteReview = createElement('button', 'moderation-action moderation-action-delete', `Delete ${noun}`);
  deleteReview.type = 'button';
  const message = createElement('span', 'moderation-card-message');
  message.setAttribute('role', 'status');
  actions.append(approve, reject, deleteReview, message);
  controls.append(actions);

  const moderate = async action => {
    const editedTitle = titleInput.value.trim();
    const editedBody = bodyTextarea.value.trim();
    if (!isArticle && ((editedTitle && editedTitle.length < 3) || editedTitle.length > 120)) {
      message.textContent = 'The public title must contain 3–120 characters or be left empty.';
      titleInput.focus();
      return;
    }
    if (Array.from(editedBody).length < bodyTextarea.minLength || Array.from(editedBody).length > bodyTextarea.maxLength) {
      message.textContent = `The public ${noun} text must contain ${bodyTextarea.minLength}–${bodyTextarea.maxLength.toLocaleString('en')} characters.`;
      bodyTextarea.focus();
      return;
    }
    approve.disabled = true;
    reject.disabled = true;
    deleteReview.disabled = true;
    message.textContent = action === 'approve' ? 'Approving…' : 'Rejecting…';
    try {
      await onModerate(review.id, action, textarea.value, editedTitle, editedBody);
      article.remove();
    } catch (error) {
      message.textContent = error instanceof Error ? error.message : `Could not update ${noun}.`;
      approve.disabled = false;
      reject.disabled = false;
      deleteReview.disabled = false;
    }
  };
  approve.addEventListener('click', () => moderate('approve'));
  reject.addEventListener('click', () => moderate('reject'));

  deleteReview.addEventListener('click', async () => {
    const confirmed = window.confirm(
      isArticle
        ? `Permanently delete this article ${noun}?${review.parentId ? '' : ' All replies to the comment will also be deleted.'} Separate article ratings will remain.`
        : 'Permanently delete this written player review? Its separate star rating will remain. All replies to this review will also be deleted.'
    );
    if (!confirmed) return;
    approve.disabled = true;
    reject.disabled = true;
    deleteReview.disabled = true;
    message.textContent = `Deleting ${noun}…`;
    try {
      await onModerate(review.id, 'delete_review');
      article.remove();
    } catch (error) {
      message.textContent = error instanceof Error ? error.message : 'Could not delete review.';
      approve.disabled = false;
      reject.disabled = false;
      deleteReview.disabled = false;
    }
  });

  article.append(meta, author, content);

  const replies = Array.isArray(review.replies) ? review.replies : [];
  if (replies.length) {
    const replySection = createElement('section', 'moderation-replies');
    replySection.append(createElement('h3', '', 'Review discussion'));
    replies.forEach(reply => {
      const replyCard = createElement('article', 'moderation-reply-card');
      const replyHeader = createElement('div', 'moderation-reply-header');
      const role = reply.author?.role === 'review_author' ? 'Review author' : 'Brand representative';
      const replyAuthor = createElement('strong', '', reply.author?.displayName ? `${reply.author.displayName} · ${role}` : role);
      replyHeader.append(replyAuthor, createElement('time', '', formatDate(reply.createdAt)));
      const replyBody = createElement('p', '', reply.body);
      const replyActions = createElement('div', 'moderation-reply-actions');
      const deleteReply = createElement('button', 'moderation-action moderation-action-delete', 'Delete response');
      deleteReply.type = 'button';
      const replyMessage = createElement('span', 'moderation-card-message');
      replyMessage.setAttribute('role', 'status');
      const editor = createElement('textarea', '');
      editor.setAttribute('aria-label', 'Edit reply');
      editor.maxLength = 3000;
      editor.rows = 4;
      const edit = createElement('button', 'moderation-action', 'Edit reply');
      const cancel = createElement('button', 'moderation-action', 'Cancel');
      edit.type = cancel.type = 'button';
      const setEditing = editing => {
        editor.hidden = cancel.hidden = !editing;
        replyBody.hidden = deleteReply.hidden = editing;
        edit.textContent = editing ? 'Save reply' : 'Edit reply';
        replyMessage.textContent = '';
        if (editing) {
          editor.value = replyBody.textContent;
          editor.focus();
        }
      };
      setEditing(false);
      cancel.addEventListener('click', () => setEditing(false));
      edit.addEventListener('click', async () => {
        if (editor.hidden) return setEditing(true);
        const body = editor.value.trim();
        if (body.length < 10 || body.length > 3000) {
          replyMessage.textContent = 'Enter 10 to 3,000 characters.';
          editor.focus();
          return;
        }
        edit.disabled = cancel.disabled = editor.disabled = true;
        replyMessage.textContent = 'Saving…';
        try {
          await onModerate(review.id, 'edit_reply', '', '', body, reply.id);
          replyBody.textContent = body;
          setEditing(false);
        } catch (error) {
          replyMessage.textContent = error instanceof Error ? error.message : 'Could not save reply.';
        } finally {
          edit.disabled = cancel.disabled = editor.disabled = false;
        }
      });
      deleteReply.addEventListener('click', async () => {
        if (!window.confirm('Permanently delete this reply?')) return;
        edit.disabled = deleteReply.disabled = true;
        replyMessage.textContent = 'Deleting response…';
        try {
          await onModerate(review.id, 'delete_reply', '', '', '', reply.id);
          replyCard.remove();
          if (!replySection.querySelector('.moderation-reply-card')) replySection.remove();
        } catch (error) {
          replyMessage.textContent = error instanceof Error ? error.message : 'Could not delete response.';
          edit.disabled = deleteReply.disabled = false;
        }
      });
      replyActions.append(edit, cancel, deleteReply, replyMessage);
      replyCard.append(replyHeader, replyBody, editor, replyActions);
      replySection.append(replyCard);
    });
    article.append(replySection);
  }

  article.append(controls);
  return article;
};

export const newsletterStatusLabel = status => {
  const text = typeof status === 'string' ? status.replace(/[_-]+/g, ' ').trim().toLowerCase() : '';
  return text ? text[0].toUpperCase() + text.slice(1) : 'Not subscribed';
};

const icon = name => siteIconMarkup(name, 'site-icon', 16);

const csvCell = value => {
  const text = String(value ?? '');
  // Keep user-entered values literal in spreadsheets, including + phone prefixes.
  const literal = /^[\u0000-\u0020\s]*[=+\-@＝＋－＠]|^[\t\r\n]/u.test(text) ? "'" + text : text;
  return '"' + literal.replaceAll('"', '""') + '"';
};

export const contactsCsv = users => {
  const header = ['Name', 'Email', 'Phone', 'Telegram', 'Country', 'Language', 'Newsletter status'];
  const rows = users.map(user => [
    user.displayName,
    user.email,
    user.phoneNumber,
    user.telegramUsername ? '@' + String(user.telegramUsername).replace(/^@+/, '') : '',
    user.countryCode,
    user.locale,
    newsletterStatusLabel(user.newsletterStatus),
  ]);
  return '\uFEFF' + [header, ...rows].map(row => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
};

export const collectModeratorContacts = async (fetchPage, signal) => {
  const contacts = [];
  const ids = new Set();
  let expectedTotal;
  for (let offset = 0; ; offset += USERS_PAGE_SIZE) {
    signal?.throwIfAborted();
    const { users, pagination } = await fetchPage(offset, USERS_PAGE_SIZE, signal);
    signal?.throwIfAborted();
    const total = pagination?.total;
    if (!Number.isSafeInteger(total) || total < 0 || (expectedTotal !== undefined && total !== expectedTotal)
      || !Array.isArray(users) || users.length !== Math.min(USERS_PAGE_SIZE, total - offset)
      || pagination.hasMore !== (offset + USERS_PAGE_SIZE < total)) {
      throw new Error('incomplete_contacts');
    }
    expectedTotal = total;
    for (const user of users) {
      if (!user?.userId || ids.has(user.userId)) throw new Error('incomplete_contacts');
      ids.add(user.userId);
      contacts.push(user);
    }
    if (!pagination.hasMore) return contacts;
  }
};

const downloadContacts = contacts => {
  const url = URL.createObjectURL(new Blob([contactsCsv(contacts)], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'spincresta-contacts-' + new Date().toISOString().slice(0, 10) + '.csv';
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const emailContact = email => {
  const contact = createElement('div', 'moderation-user-email');
  const link = createElement('a', '', email);
  link.href = 'mailto:' + encodeURIComponent(email).replace('%40', '@');
  const copy = createElement('button', 'moderation-copy-email');
  copy.type = 'button';
  copy.setAttribute('aria-label', 'Copy email address: ' + email);
  copy.title = 'Copy email address';
  copy.innerHTML = icon('copy');
  const status = createElement('small', 'moderation-copy-status');
  status.setAttribute('role', 'status');
  let reset;
  copy.addEventListener('click', async () => {
    window.clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(email);
      copy.innerHTML = icon('check');
      copy.title = 'Email copied';
      status.textContent = 'Email copied.';
      status.classList.remove('is-error');
      reset = window.setTimeout(() => {
        copy.innerHTML = icon('copy');
        copy.title = 'Copy email address';
        status.textContent = '';
      }, 2000);
    } catch {
      status.textContent = 'Could not copy. Select the address to copy it manually.';
      status.classList.add('is-error');
    }
  });
  contact.append(link, copy, status);
  return contact;
};

const representativeNameEditor = (user, onSave) => {
  const editor = createElement('details', 'moderation-name-editor');
  const toggle = createElement('summary', '', 'Edit public name');
  const form = document.createElement('form');
  const label = createElement('label', '', 'Public name for all replies');
  const input = document.createElement('input');
  input.required = true;
  input.minLength = 2;
  input.maxLength = 60;
  input.value = user.displayName;
  label.append(input);
  const submit = createElement('button', 'moderation-button', 'Save name');
  submit.type = 'submit';
  const message = createElement('small');
  message.setAttribute('role', 'status');
  form.append(label, submit, message);
  editor.append(toggle, form);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    message.textContent = 'Saving…';
    try {
      await onSave({ userId: user.userId, action: 'renameRepresentative', displayName: input.value.trim() });
    } catch (error) {
      message.textContent = error.message === 'invalid_display_name'
        ? 'Enter a public name of 2–60 characters.'
        : 'Could not save the name. Refresh and try again.';
      submit.disabled = false;
    }
  });
  return editor;
};

const userCard = (user, brands, onSave) => {
  const row = createElement('article', 'moderation-user-card');
  const identityCell = createElement('header', 'moderation-user-card-heading');
  const identity = createElement('div', 'moderation-user-identity');
  if (user.avatarUrl) {
    const avatar = document.createElement('img');
    avatar.src = user.avatarUrl;
    avatar.alt = '';
    avatar.loading = 'lazy';
    identity.append(avatar);
  }
  const identityText = createElement('div');
  identityText.append(createElement('strong', '', user.displayName || 'SpinCresta player'));
  if (user.email) identityText.append(emailContact(user.email));
  const labels = createElement('span', 'moderation-user-labels');
  labels.append(createElement('span', '', (user.locale || 'en').toUpperCase()));
  if (user.role === 'moderator') labels.append(createElement('span', '', 'Moderator'));
  if (Array.isArray(user.representativeBrands) && user.representativeBrands.length) labels.append(createElement('span', '', 'Brand representative'));
  identityText.append(labels);
  if (user.representativeBrands?.length) identityText.append(representativeNameEditor(user, onSave));
  identity.append(identityText);
  identityCell.append(identity);

  const facts = createElement('dl', 'account-profile-facts moderation-user-facts');
  const fact = (label, iconName, value = '') => {
    const item = createElement('div');
    const term = createElement('dt', '', label);
    term.insertAdjacentHTML('afterbegin', icon(iconName));
    const details = createElement('dd', '', value);
    item.append(term, details);
    facts.append(item);
    return details;
  };
  fact('Country', 'globe', user.countryCode || '—');
  const phone = fact('Phone', 'phone');
  if (user.phoneNumber) {
    const phoneLink = createElement('a', '', user.phoneNumber);
    phoneLink.href = `tel:${user.phoneNumber.replace(/[^+\d]/g, '')}`;
    phone.append(phoneLink);
  } else phone.textContent = '—';
  const telegram = fact('Telegram', 'chat');
  if (user.telegramUsername) {
    const telegramLink = createElement('a', '', `@${user.telegramUsername}`);
    telegramLink.href = `https://t.me/${user.telegramUsername}`;
    telegramLink.target = '_blank';
    telegramLink.rel = 'noopener noreferrer';
    telegram.append(telegramLink);
  } else telegram.textContent = '—';
  fact('Registered', 'calendar', formatDate(user.registeredAt));
  fact('Last sign-in', 'clock', formatDate(user.lastSignInAt));
  fact('Newsletter', 'mail', newsletterStatusLabel(user.newsletterStatus));
  const accessCell = createElement('div', 'moderation-user-access');
  const roleField = createElement('div', 'moderation-role-field');
  const roleSelect = document.createElement('select');
  roleSelect.setAttribute('aria-label', `Brand access: ${user.displayName || 'SpinCresta player'}`);
  roleSelect.innerHTML = '<option value="user">Player</option><option value="brand_representative">Brand representative</option>';
  roleSelect.value = user.representativeBrands?.length ? 'brand_representative' : 'user';
  roleField.append(roleSelect);
  const brandPicker = document.createElement('details');
  brandPicker.className = 'moderation-brand-picker';
  const brandSummary = document.createElement('summary');
  const brandPanel = createElement('div', 'moderation-brand-picker-panel');
  const brandSearch = document.createElement('input');
  brandSearch.type = 'search';
  brandSearch.placeholder = 'Search brands';
  brandSearch.setAttribute('aria-label', 'Search brands');
  const brandOptions = createElement('div', 'moderation-brand-options');
  const assigned = new Set((user.representativeBrands || []).map(brand => brand.slug));
  const checkboxes = [];

  const updateBrandSummary = () => {
    const selectedCount = checkboxes.filter(checkbox => checkbox.checked).length;
    brandSummary.textContent = selectedCount
      ? `${selectedCount} brand${selectedCount === 1 ? '' : 's'} selected`
      : 'Choose brands';
  };

  brands.forEach(brand => {
    const label = document.createElement('label');
    label.dataset.search = `${brand.name} ${brand.slug}`.toLowerCase();
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.value = brand.slug;
    checkbox.checked = assigned.has(brand.slug);
    checkbox.addEventListener('change', updateBrandSummary);
    checkboxes.push(checkbox);
    label.append(checkbox, createElement('span', '', brand.name));
    brandOptions.append(label);
  });
  updateBrandSummary();
  brandSearch.addEventListener('input', () => {
    const query = brandSearch.value.trim().toLowerCase();
    Array.from(brandOptions.children).forEach(option => {
      option.hidden = Boolean(query) && !option.dataset.search.includes(query);
    });
  });
  brandPanel.append(brandSearch, brandOptions);
  brandPicker.append(brandSummary, brandPanel);
  brandPicker.addEventListener('toggle', () => {
    if (!brandPicker.open) return;
    document.querySelectorAll('.moderation-brand-picker[open]').forEach(picker => {
      if (picker !== brandPicker) picker.open = false;
    });
  });
  brandPicker.hidden = roleSelect.value !== 'brand_representative';
  roleSelect.addEventListener('change', () => {
    brandPicker.hidden = roleSelect.value !== 'brand_representative';
    if (brandPicker.hidden) brandPicker.open = false;
  });
  const save = createElement('button', 'moderation-button', 'Save role');
  save.type = 'button';
  const message = createElement('small');
  save.addEventListener('click', async () => {
    const brandSlugs = checkboxes.filter(checkbox => checkbox.checked).map(checkbox => checkbox.value);
    if (roleSelect.value === 'brand_representative' && !brandSlugs.length) { message.textContent = 'Choose at least one brand.'; return; }
    save.disabled = true;
    message.textContent = 'Saving…';
    try {
      await onSave({ userId: user.userId, role: roleSelect.value, brandSlugs });
      brandPicker.open = false;
      message.textContent = 'Saved';
    } catch { message.textContent = 'Could not save'; save.disabled = false; }
  });
  accessCell.append(roleField, save, brandPicker, message);
  row.append(identityCell, facts, accessCell);
  row.dataset.search = [user.displayName, user.email, user.countryCode, user.phoneNumber, user.telegramUsername]
    .filter(Boolean).join(' ').toLowerCase();
  return row;
};

export const initModeratorPage = async () => {
  const root = document.querySelector('[data-moderator-page]');
  if (!root) return;

  document.addEventListener('click', event => {
    root.querySelectorAll('.moderation-brand-picker[open]').forEach(picker => {
      if (!picker.contains(event.target)) picker.open = false;
    });
  });

  const loading = root.querySelector('[data-moderator-loading]');
  const access = root.querySelector('[data-moderator-access]');
  const list = root.querySelector('[data-moderator-list]');
  const contentType = root.querySelector('[data-moderator-content]');
  const queueHeading = root.querySelector('[data-moderator-queue-heading]');
  const queueIntro = root.querySelector('[data-moderator-queue-intro]');
  const loadMore = root.querySelector('[data-moderator-more]');
  const empty = root.querySelector('[data-moderator-empty]');
  const notice = root.querySelector('[data-moderator-notice]');
  const signIn = root.querySelector('[data-moderator-signin]');
  const filters = Array.from(root.querySelectorAll('[data-moderator-status]'));
  const viewButtons = Array.from(root.querySelectorAll('[data-moderator-view]'));
  const viewMenu = root.querySelector('.account-menu[role="tablist"]');
  const compactMenu = window.matchMedia('(max-width: 820px)');
  const panels = Array.from(root.querySelectorAll('[data-moderator-panel]'));
  const usersLoading = root.querySelector('[data-moderator-users-loading]');
  const usersEmpty = root.querySelector('[data-moderator-users-empty]');
  const usersList = root.querySelector('[data-moderator-users-list]');
  const userSearch = root.querySelector('[data-moderator-user-search]');
  const userTotal = root.querySelector('[data-moderator-user-total]');
  const userRefresh = root.querySelector('[data-moderator-user-refresh]');
  const userExport = root.querySelector('[data-moderator-user-export]');
  const exportStatus = root.querySelector('[data-moderator-export-status]');
  const endpoint = document.documentElement.dataset.moderationEndpoint
    || DEFAULT_MODERATION_ENDPOINT;
  const articleEndpoint = document.documentElement.dataset.articleModerationEndpoint
    || DEFAULT_ARTICLE_MODERATION_ENDPOINT;
  const usersEndpoint = document.documentElement.dataset.moderationUsersEndpoint
    || DEFAULT_USERS_ENDPOINT;
  let account = null;
  let currentStatus = 'pending';
  let accessToken = '';
  let currentView = 'reviews';
  let usersLoaded = false;
  let availableBrands = [];
  let accessRequest = 0;
  let usersRequest = 0;
  let reviewsRequest = 0;
  let exporting = null;
  let directoryCount = 0;

  const showNotice = (message, state = '') => {
    notice.textContent = message;
    notice.dataset.state = state;
    notice.hidden = !message;
  };

  const showExportStatus = message => {
    exportStatus.textContent = message;
    exportStatus.hidden = !message;
  };

  const syncExportControl = () => {
    userExport.hidden = !usersLoaded || !accessToken;
    userExport.disabled = userExport.hidden || !directoryCount || Boolean(exporting);
  };

  const cancelExport = () => {
    exporting?.abort();
    exporting = null;
    showExportStatus('');
  };

  const showAccess = message => {
    accessToken = '';
    usersLoaded = false;
    availableBrands = [];
    directoryCount = 0;
    cancelExport();
    syncExportControl();
    showNotice('');
    usersList.replaceChildren();
    usersList.hidden = true;
    userTotal.textContent = '';
    list.replaceChildren();
    loading.hidden = true;
    usersLoading.hidden = true;
    list.hidden = true;
    empty.hidden = true;
    if (loadMore) loadMore.hidden = true;
    panels.forEach(panel => {
      panel.hidden = true;
      panel.removeAttribute('aria-busy');
    });
    access.querySelector('p').textContent = message;
    signIn.textContent = account?.getState().signedIn
      ? 'Open account / switch user'
      : 'Sign in with Google';
    access.hidden = false;
  };

  const filterUsers = () => {
    if (!usersLoaded) return;
    const query = userSearch.value.trim().toLowerCase();
    const rows = Array.from(usersList.children);
    let visible = 0;
    rows.forEach(row => {
      row.hidden = Boolean(query) && !row.dataset.search.includes(query);
      if (!row.hidden) visible += 1;
    });
    usersEmpty.hidden = visible !== 0;
    usersList.hidden = visible === 0;
  };

  const loadUsers = async ({ force = false } = {}) => {
    const token = accessToken;
    if (!token || usersLoaded && !force) return;
    const request = ++usersRequest;
    const generation = accessRequest;
    const isCurrent = () => request === usersRequest && generation === accessRequest && token === accessToken;
    usersLoaded = false;
    syncExportControl();
    usersLoading.hidden = false;
    const panel = usersLoading.closest('[data-moderator-panel]');
    panel.setAttribute('aria-busy', 'true');
    usersEmpty.hidden = true;
    usersList.hidden = true;
    userTotal.textContent = '';
    usersList.replaceChildren();
    let response, body;
    try {
      response = await fetch(`${usersEndpoint}?limit=${USERS_PAGE_SIZE}&offset=0`, {
        headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
      });
      body = await response.json().catch(() => ({}));
    } catch { /* show a retryable error below */ }
    if (!isCurrent()) return;
    usersLoading.hidden = true;
    panel.removeAttribute('aria-busy');
    if (!response) {
      usersEmpty.textContent = 'Could not load registered users. Select Refresh to try again.';
      usersEmpty.hidden = false;
      return;
    }
    if (response.status === 401) return showAccess('Sign in with an approved moderator account to continue.');
    if (response.status === 403) return showAccess('This account does not have moderator access.');
    if (!response.ok) return showAccess('The registered-user directory is temporarily unavailable. Please try again.');
    const users = Array.isArray(body.users) ? body.users : [];
    availableBrands = Array.isArray(body.brands) ? body.brands : [];
    const saveUser = async payload => {
      if (!isCurrent()) throw new Error('request_expired');
      const result = await fetch(usersEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const data = await result.json().catch(() => ({}));
      if (!result.ok || !data.ok || !isCurrent()) throw new Error(data.error || 'update_failed');
      usersLoaded = false;
      await loadUsers({ force: true });
      showNotice(payload.action === 'renameRepresentative' ? 'Public name updated.' : 'Brand representative access updated.', 'success');
    };
    users.forEach(user => usersList.append(userCard(user, availableBrands, saveUser)));
    const count = body.pagination?.total ?? users.length;
    userTotal.textContent = `${count} ${count === 1 ? 'user' : 'users'}`;
    usersEmpty.textContent = 'No registered users found.';
    directoryCount = count;
    usersLoaded = true;
    syncExportControl();
    filterUsers();
  };

  const exportContacts = async () => {
    const token = accessToken;
    const generation = accessRequest;
    if (!token || !usersLoaded || !directoryCount || exporting) return;

    const controller = new AbortController();
    exporting = controller;
    syncExportControl();
    showExportStatus('Preparing all contacts…');
    try {
      const contacts = await collectModeratorContacts(async (offset, limit, signal) => {
        const response = await fetch(`${usersEndpoint}?limit=${limit}&offset=${offset}`, {
          headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
          cache: 'no-store',
          signal,
        });
        if (!response.ok) throw Object.assign(new Error('export_failed'), { status: response.status });
        return response.json();
      }, controller.signal);
      if (exporting !== controller || generation !== accessRequest || token !== accessToken) return;
      if (contacts.length) downloadContacts(contacts);
      showExportStatus(contacts.length ? 'Contacts exported.' : 'No contacts to export.');
    } catch (error) {
      if (exporting !== controller || controller.signal.aborted) return;
      if (error?.status === 401 || error?.status === 403) {
        showAccess('Sign in with an approved moderator account to continue.');
        return;
      }
      showExportStatus('Could not export all contacts. Try again.');
    } finally {
      if (exporting === controller) exporting = null;
      syncExportControl();
    }
  };

  const openView = async view => {
    currentView = view === 'users' ? 'users' : 'reviews';
    viewButtons.forEach(button => {
      const active = button.dataset.moderatorView === currentView;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
    });
    panels.forEach(panel => { panel.hidden = !access.hidden || panel.dataset.moderatorPanel !== currentView; });
    if (!accessToken) return;
    if (currentView === 'users') await loadUsers();
    else await loadReviews(currentStatus);
  };

  const moderate = async (reviewId, action, note = '', title = '', reviewBody = '', replyId = '', kind = 'brands') => {
    const isArticle = kind === 'articles';
    const response = await fetch(isArticle ? articleEndpoint : endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(isArticle
        ? { commentId: reviewId, action: action === 'delete_review' ? 'delete' : action, note, body: reviewBody }
        : { reviewId, replyId, action, note, title, body: reviewBody }),
    });
    const responseBody = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (responseBody.error === 'comment_not_found') throw new Error('This comment no longer exists.');
      if (responseBody.error === 'review_not_found') throw new Error('This review no longer exists.');
      if (responseBody.error === 'reply_not_found') throw new Error('This reply no longer exists.');
      throw new Error(action.startsWith('delete_')
        ? 'Could not delete this content. Please try again.'
        : `Could not update this ${isArticle ? 'comment' : 'review'}. Please try again.`);
    }
    const notices = isArticle ? {
      approve: 'Article comment approved.',
      reject: 'Article comment rejected.',
      delete_review: 'Article comment permanently deleted. Separate article ratings were kept.',
    } : {
      approve: 'Review approved and published.',
      reject: 'Review rejected.',
      delete_review: 'Written player review permanently deleted. Its star rating was kept.',
      edit_reply: 'Reply updated.',
      delete_reply: 'Reply permanently deleted.',
    };
    showNotice(notices[action] || 'Moderation action completed.', 'success');
  };

  const loadReviews = async (status, {append = false} = {}) => {
    const token = accessToken;
    if (!token) return;
    const request = ++reviewsRequest;
    const generation = accessRequest;
    const kind = contentType?.value === 'articles' ? 'articles' : 'brands';
    const isArticle = kind === 'articles';
    const noun = isArticle ? 'comments' : 'reviews';
    const queueEndpoint = isArticle ? articleEndpoint : endpoint;
    if (queueHeading) queueHeading.innerHTML = siteIconMarkup('chat','site-icon',18) + (isArticle ? ' Article comments and replies' : ' Player reviews');
    if (queueIntro) queueIntro.textContent = isArticle
      ? 'Moderate each comment and reply separately. Approved replies are public only under an approved comment.'
      : 'Pending reviews are listed oldest first. Approved reviews appear on the brand page.';
    currentStatus = STATUSES.includes(status) ? status : 'pending';
    filters.forEach(button => {
      const active = button.dataset.moderatorStatus === currentStatus;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    loading.hidden = false;
    const panel = loading.closest('[data-moderator-panel]');
    panel.setAttribute('aria-busy', 'true');
    access.hidden = true;
    empty.hidden = true;
    const offset = append ? list.children.length : 0;
    if (!append) { list.hidden = true; list.replaceChildren(); }
    if (loadMore) loadMore.hidden = true;
    showNotice('');

    let response, body;
    try {
      response = await fetch(`${queueEndpoint}?status=${currentStatus}&limit=50&offset=${offset}`, {
        headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
      });
      body = await response.json().catch(() => ({}));
    } catch { /* show a retryable error below */ }
    if (request !== reviewsRequest || generation !== accessRequest || token !== accessToken) return;
    loading.hidden = true;
    panel.removeAttribute('aria-busy');

    if (!response) {
      empty.textContent = `Could not load ${noun}. Select a status to try again.`;
      empty.hidden = false;
      return;
    }

    if (response.status === 401) {
      showAccess('Sign in with an approved moderator account to continue.');
      return;
    }
    if (response.status === 403) {
      showAccess('This account does not have moderator access.');
      return;
    }
    if (!response.ok) {
      showAccess('The moderation queue is temporarily unavailable. Please try again.');
      return;
    }

    const rows = isArticle ? body.comments : body.reviews;
    const reviews = Array.isArray(rows) ? rows : [];
    const existing = new Set([...list.children].map(card => card.dataset.reviewId));
    const moderateRow = (id, action, note = '', title = '', body = '', replyId = '') =>
      moderate(id, action, note, title, body, replyId, kind);
    reviews.filter(review=>!existing.has(review.id)).forEach(review => list.append(reviewCard(review, moderateRow)));
    list.hidden = list.children.length === 0;
    empty.hidden = list.children.length !== 0;
    if (loadMore) loadMore.hidden = !body.pagination?.hasMore;
    empty.textContent = currentStatus === 'pending'
      ? `No ${noun} are waiting for moderation.`
      : `No ${currentStatus} ${noun} found.`;
  };

  signIn.addEventListener('click', () => account?.openSignIn());
  filters.forEach(button => {
    button.addEventListener('click', () => loadReviews(button.dataset.moderatorStatus));
  });
  contentType?.addEventListener('change', () => loadReviews(currentStatus));
  loadMore?.addEventListener('click', () => loadReviews(currentStatus,{append:true}));
  const syncMenuOrientation = () => viewMenu.setAttribute('aria-orientation', compactMenu.matches ? 'horizontal' : 'vertical');
  syncMenuOrientation();
  compactMenu.addEventListener('change', syncMenuOrientation);
  viewButtons.forEach((button, index) => {
    button.addEventListener('click', () => openView(button.dataset.moderatorView));
    button.addEventListener('keydown', event => {
      const last = viewButtons.length - 1;
      const previous = compactMenu.matches ? 'ArrowLeft' : 'ArrowUp';
      const next = compactMenu.matches ? 'ArrowRight' : 'ArrowDown';
      const target = { Home: 0, End: last, [previous]: index ? index - 1 : last, [next]: index === last ? 0 : index + 1 }[event.key];
      if (target === undefined) return;
      event.preventDefault();
      viewButtons[target].focus();
      openView(viewButtons[target].dataset.moderatorView);
    });
  });
  userSearch.addEventListener('input', filterUsers);
  userRefresh.addEventListener('click', () => loadUsers({ force: true }));
  userExport.addEventListener('click', exportContacts);

  const syncAccess = async () => {
    const request = ++accessRequest;
    accessToken = '';
    cancelExport();
    usersList.hidden = true;
    usersList.replaceChildren();
    syncExportControl();
    if (!account?.getState().signedIn) {
      showAccess('Sign in with an approved moderator account to continue.');
      return;
    }
    const token = await account.getAccessToken();
    if (request !== accessRequest) return;
    accessToken = token;
    if (!accessToken) {
      showAccess('Your session has expired. Sign in again to continue.');
      return;
    }
    access.hidden = true;
    usersLoaded = false;
    await openView(currentView);
  };

  account = await waitForAccount();
  window.addEventListener('spincresta:account-state', () => {
    if (!account) account = window.SpinCrestaAccount || null;
    syncAccess().catch(() => {
      showAccess('The moderation queue is temporarily unavailable. Please try again.');
    });
  });
  await syncAccess();
};
