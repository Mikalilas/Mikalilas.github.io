/*==============================================================
  custom.js – Lab 11: contact form processing & validation
==============================================================*/
document.addEventListener('DOMContentLoaded', function () {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const submitBtn = document.getElementById('submitBtn');
  const clearBtn = document.getElementById('clearBtn');
  const resultBox = document.getElementById('formResult');
  const resultData = document.getElementById('resultData');
  const resultAverage = document.getElementById('resultAverage');

  const fields = {
    firstName: document.getElementById('firstName'),
    lastName: document.getElementById('lastName'),
    email: document.getElementById('email'),
    phone: document.getElementById('phone'),
    address: document.getElementById('address'),
    rating1: document.getElementById('rating1'),
    rating2: document.getElementById('rating2'),
    rating3: document.getElementById('rating3')
  };

  const labels = {
    firstName: 'First name',
    lastName: 'Last name',
    email: 'Email',
    phone: 'Phone number',
    address: 'Address',
    rating1: 'Design rating',
    rating2: 'Content rating',
    rating3: 'Skills rating'
  };

  /*------------------------------------------------------------
    Validation rules – return an error message or '' if valid
  ------------------------------------------------------------*/
  const lettersOnly = /^\p{L}+$/u;
  const emailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function getError(name) {
    const value = fields[name].value.trim();

    if (value === '') {
      // number inputs return '' for non-numeric text too
      if (name.startsWith('rating') && fields[name].validity.badInput) {
        return 'Rating must be a number from 1 to 10.';
      }
      return 'This field is required.';
    }

    switch (name) {
      case 'firstName':
      case 'lastName':
        return lettersOnly.test(value) ? '' : 'Only letters are allowed.';
      case 'email':
        return emailFormat.test(value) ? '' : 'Enter a valid email address (e.g. name@mail.com).';
      case 'phone':
        return /^\+370 6\d{2} \d{5}$/.test(value) ? '' : 'Phone number must be in the format +370 6xx xxxxx.';
      case 'rating1':
      case 'rating2':
      case 'rating3': {
        const num = Number(value);
        return Number.isInteger(num) && num >= 1 && num <= 10 ? '' : 'Rating must be a whole number from 1 to 10.';
      }
      default:
        return '';
    }
  }

  function showError(name, message) {
    const input = fields[name];
    const errorEl = input.parentElement.querySelector('.field-error');
    input.classList.toggle('is-invalid', message !== '');
    input.classList.toggle('is-valid', message === '');
    errorEl.textContent = message;
  }

  function clearError(name) {
    const input = fields[name];
    input.classList.remove('is-invalid', 'is-valid');
    input.parentElement.querySelector('.field-error').textContent = '';
  }

  // Submit is enabled only when every field is filled in and valid
  function updateSubmitState() {
    submitBtn.disabled = Object.keys(fields).some(function (name) {
      return getError(name) !== '';
    });
  }

  /*------------------------------------------------------------
    Phone formatting: digits only -> +370 6xx xxxxx
  ------------------------------------------------------------*/
  function formatPhone(raw) {
    let digits = raw.replace(/\D/g, '');

    // Drop the country code that the formatter itself adds
    if (digits.startsWith('370')) {
      digits = digits.slice(3);
    }
    // Lithuanian mobile numbers start with 6
    digits = digits.replace(/^[^6]+/, '');
    // Limit the length: 8 digits after +370
    digits = digits.slice(0, 8);

    if (digits === '') return '';
    let formatted = '+370 ' + digits.slice(0, 3);
    if (digits.length > 3) {
      formatted += ' ' + digits.slice(3);
    }
    return formatted;
  }

  // Block any non-digit key typed into the phone field
  fields.phone.addEventListener('beforeinput', function (e) {
    if (e.inputType === 'insertText' && e.data && /\D/.test(e.data)) {
      e.preventDefault();
    }
  });

  fields.phone.addEventListener('input', function () {
    fields.phone.value = formatPhone(fields.phone.value);
  });

  /*------------------------------------------------------------
    Real-time validation
  ------------------------------------------------------------*/
  Object.keys(fields).forEach(function (name) {
    fields[name].addEventListener('input', function () {
      showError(name, getError(name));
      updateSubmitState();
    });

    fields[name].addEventListener('blur', function () {
      showError(name, getError(name));
    });
  });

  /*------------------------------------------------------------
    Submit: collect data, log it and display it below the form
  ------------------------------------------------------------*/
  form.addEventListener('submit', function (e) {
    e.preventDefault();

    // Final check in case the button was enabled some other way
    let hasErrors = false;
    Object.keys(fields).forEach(function (name) {
      const error = getError(name);
      showError(name, error);
      if (error) hasErrors = true;
    });
    if (hasErrors) {
      updateSubmitState();
      return;
    }

    const formData = {
      firstName: fields.firstName.value.trim(),
      lastName: fields.lastName.value.trim(),
      email: fields.email.value.trim(),
      phone: fields.phone.value.trim(),
      address: fields.address.value.trim(),
      rating1: Number(fields.rating1.value),
      rating2: Number(fields.rating2.value),
      rating3: Number(fields.rating3.value)
    };

    console.log(formData);

    // Show every value as "Label: value"
    resultData.innerHTML = '';
    Object.keys(formData).forEach(function (key) {
      const line = document.createElement('p');
      line.textContent = labels[key] + ': ' + formData[key];
      resultData.appendChild(line);
    });

    // Average of the 3 ratings
    const average = (formData.rating1 + formData.rating2 + formData.rating3) / 3;
    resultAverage.textContent =
      formData.firstName + ' ' + formData.lastName + ': ' + average.toFixed(1);

    resultBox.hidden = false;
  });

  /*------------------------------------------------------------
    Clear button: reset the form to its initial state
  ------------------------------------------------------------*/
  clearBtn.addEventListener('click', function () {
    form.reset();

    Object.keys(fields).forEach(function (name) {
      clearError(name);
    });

    resultData.innerHTML = '';
    resultAverage.textContent = '';
    resultBox.hidden = true;

    submitBtn.disabled = true;
  });

  updateSubmitState();
});

/*==============================================================
  Lab 12: interactive skill progress module (progress.html)
==============================================================*/
document.addEventListener('DOMContentLoaded', function () {
  const board = document.querySelector('.progress-module .pm-board');
  if (!board) return;

  const STORAGE_KEY = 'skillProgressStatuses';
  const STATUSES = ['Planned', 'In Progress', 'Completed'];

  // Level & rank table from Lab 10 (max = first XP value of the next level)
  const LEVELS = [
    { level: 1, min: 0, max: 50, rank: 'Beginner' },
    { level: 2, min: 50, max: 150, rank: 'Trainee' },
    { level: 3, min: 150, max: 300, rank: 'Specialist' },
    { level: 4, min: 300, max: null, rank: 'Professional' }
  ];

  // Initial skill data (same skills as Lab 10, 320 XP in total)
  const initialSkills = [
    { id: 'sql', name: 'SQL Databases', icon: 'bi-database', status: 'Planned', xp: 45 },
    { id: 'docker', name: 'Docker Basics', icon: 'bi-box-seam', status: 'Planned', xp: 40 },
    { id: 'git', name: 'Git & GitHub', icon: 'bi-git', status: 'In Progress', xp: 50 },
    { id: 'pandas', name: 'Data Analysis with Pandas', icon: 'bi-graph-up', status: 'In Progress', xp: 60 },
    { id: 'cpp', name: 'C++ Fundamentals', icon: 'bi-terminal', status: 'Completed', xp: 70 },
    { id: 'python', name: 'Python Basics', icon: 'bi-filetype-py', status: 'Completed', xp: 55 }
  ];

  const skills = loadSkills();

  /*------------------------------------------------------------
    Local Storage: save / restore skill statuses
  ------------------------------------------------------------*/
  function loadSkills() {
    const list = initialSkills.map(function (skill) {
      return Object.assign({}, skill);
    });

    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    } catch (e) {
      saved = null;
    }
    if (!saved || typeof saved !== 'object') return list;

    list.forEach(function (skill) {
      if (STATUSES.includes(saved[skill.id])) {
        skill.status = saved[skill.id];
      }
    });
    return list;
  }

  function saveSkills() {
    const statuses = {};
    skills.forEach(function (skill) {
      statuses[skill.id] = skill.status;
    });
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(statuses));
    } catch (e) {
      // storage unavailable – the module still works without it
    }
  }

  /*------------------------------------------------------------
    Render skill cards into the board columns
  ------------------------------------------------------------*/
  function createCard(skill) {
    const card = document.createElement('article');
    card.className = 'pm-card';

    const icon = document.createElement('i');
    icon.className = 'bi ' + skill.icon + ' pm-card-icon';

    const body = document.createElement('div');
    body.className = 'pm-card-body';

    const title = document.createElement('h5');
    title.textContent = skill.name;

    const select = document.createElement('select');
    select.className = 'pm-status pm-status-select';
    select.setAttribute('aria-label', 'Status of ' + skill.name);
    STATUSES.forEach(function (status) {
      const option = document.createElement('option');
      option.value = status;
      option.textContent = status;
      option.selected = status === skill.status;
      select.appendChild(option);
    });
    select.addEventListener('change', function () {
      changeStatus(skill.id, select.value);
    });

    body.appendChild(title);
    body.appendChild(select);

    const xp = document.createElement('span');
    xp.className = 'pm-card-xp';
    xp.textContent = skill.xp + ' XP';

    card.appendChild(icon);
    card.appendChild(body);
    card.appendChild(xp);
    return card;
  }

  function renderSkills() {
    STATUSES.forEach(function (status) {
      const list = board.querySelector('.pm-card-list[data-status="' + status + '"]');
      const counter = board.querySelector('.pm-count[data-count="' + status + '"]');
      const inColumn = skills.filter(function (skill) {
        return skill.status === status;
      });

      list.innerHTML = '';
      inColumn.forEach(function (skill) {
        list.appendChild(createCard(skill));
      });
      counter.textContent = inColumn.length + (inColumn.length === 1 ? ' skill' : ' skills');
    });

    const allXp = skills.reduce(function (sum, skill) {
      return sum + skill.xp;
    }, 0);
    document.getElementById('allSkillsXp').textContent = allXp + ' XP';
  }

  /*------------------------------------------------------------
    XP, level, rank and progress bar
  ------------------------------------------------------------*/
  function calculateTotalXp() {
    return skills.reduce(function (sum, skill) {
      return skill.status === 'Completed' ? sum + skill.xp : sum;
    }, 0);
  }

  function getLevelInfo(xp) {
    for (let i = LEVELS.length - 1; i >= 0; i--) {
      if (xp >= LEVELS[i].min) return LEVELS[i];
    }
    return LEVELS[0];
  }

  function updateProgressInfo() {
    const xp = calculateTotalXp();
    const current = getLevelInfo(xp);
    const next = LEVELS[current.level]; // undefined on Level 4

    document.getElementById('totalXp').textContent = xp + ' XP';
    document.getElementById('currentLevel').textContent = 'Level ' + current.level;
    document.getElementById('currentRank').textContent = current.rank;

    let percent;
    if (next) {
      percent = Math.round(((xp - current.min) / (current.max - current.min)) * 100);
      document.getElementById('progressTitle').textContent =
        'Progress to Level ' + next.level + ' (' + next.rank + ')';
      document.getElementById('progressNum').textContent =
        percent + '% (' + xp + ' / ' + current.max + ' XP)';
      document.getElementById('progressNote').textContent =
        (current.max - xp) + ' XP remaining until the next level';
    } else {
      percent = 100;
      document.getElementById('progressTitle').textContent = 'Maximum level reached (Professional)';
      document.getElementById('progressNum').textContent = '100% (' + xp + ' XP)';
      document.getElementById('progressNote').textContent = 'All levels completed';
    }

    document.getElementById('progressFill').style.width = percent + '%';
    document.getElementById('progressTrack').setAttribute('aria-valuenow', percent);

    // Highlight the current level in the level table
    document.querySelectorAll('#levelList li').forEach(function (item, index) {
      item.classList.toggle('is-current', index === current.level - 1);
    });
  }

  /*------------------------------------------------------------
    Statistics
  ------------------------------------------------------------*/
  function updateStatistics() {
    const total = skills.length;
    const completed = skills.filter(function (skill) {
      return skill.status === 'Completed';
    }).length;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    document.getElementById('statTotal').textContent = total;
    document.getElementById('statCompleted').textContent = completed;
    document.getElementById('statPercent').textContent = percent + '%';
  }

  /*------------------------------------------------------------
    Status change: move card, recalculate everything, save
  ------------------------------------------------------------*/
  function changeStatus(id, newStatus) {
    const skill = skills.find(function (item) {
      return item.id === id;
    });
    if (!skill || !STATUSES.includes(newStatus)) return;

    skill.status = newStatus;
    saveSkills();
    updateModule();
  }

  function updateModule() {
    renderSkills();
    updateProgressInfo();
    updateStatistics();
  }

  updateModule();
});
