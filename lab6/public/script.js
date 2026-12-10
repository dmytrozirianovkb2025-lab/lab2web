document.addEventListener('DOMContentLoaded', () => {
  
  const osAndBrowserInfo = `Браузер: ${navigator.userAgent} | Платформа: ${navigator.platform}`;
  localStorage.setItem('systemInfo', osAndBrowserInfo);

  const footerElement = document.getElementById('systemInfo');
  if (footerElement) {
    footerElement.textContent = localStorage.getItem('systemInfo');
  }

  
  const variantNumber = 13;
  const commentsContainer = document.getElementById('commentsContainer');

  if (commentsContainer) {
    fetch(`https://jsonplaceholder.typicode.com/posts/${variantNumber}/comments`)
      .then(response => {
        if (!response.ok) {
          throw new Error('Помилка під час отримання даних');
        }
        return response.json();
      })
      .then(comments => {
        commentsContainer.innerHTML = '';

        comments.forEach(comment => {
          const card = document.createElement('div');
          card.style.border = '1px solid #ddd';
          card.style.borderRadius = '5px';
          card.style.padding = '12px';
          card.style.marginBottom = '10px';
          card.style.textAlign = 'left';

          card.innerHTML = `
            <h4 style="margin: 0 0 5px 0;">${comment.name}</h4>
            <small style="color: #666;">Email: ${comment.email}</small>
            <p style="margin-top: 8px; margin-bottom: 0;">${comment.body}</p>
          `;
          commentsContainer.appendChild(card);
        });
      })
      .catch(error => {
        console.error('Помилка:', error);
        commentsContainer.textContent = 'Не вдалося завантажити відгуки.';
      });
  }

 
  const modal = document.getElementById('feedbackModal');
  const closeModalBtn = document.getElementById('closeModalBtn');

  if (modal && closeModalBtn) {
    
    setTimeout(() => {
      modal.style.display = 'flex';
    }, 3000);

    closeModalBtn.addEventListener('click', () => {
      modal.style.display = 'none';
    });
  }

  
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');

  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      const formData = new FormData(contactForm);
      const payload = {
        name: formData.get('name') || '',
        email: formData.get('email') || '',
        subject: formData.get('subject') || '',
        phone: formData.get('phone') || '',
        message: formData.get('message') || ''
      };

      formStatus.textContent = 'Надсилання...';
      formStatus.style.color = 'inherit';

      try {
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (response.ok && data.ok) {
          formStatus.textContent = data.message || 'Звернення успішно збережено!';
          formStatus.style.color = 'green';
          contactForm.reset();
        } else {
          formStatus.textContent = data.error || 'Помилка перевірки даних.';
          formStatus.style.color = 'red';
        }
      } catch (err) {
        formStatus.textContent = 'Не вдалося з’єднатися із сервером.';
        formStatus.style.color = 'red';
      }
    });
  }

 
  const themeToggleBtn = document.getElementById('themeToggleBtn');

  function setAutoTheme() {
    const currentHour = new Date().getHours();
    if (currentHour >= 7 && currentHour < 21) {
      document.body.className = 'light-theme';
    } else {
      document.body.className = 'dark-theme';
    }
  }

  setAutoTheme();

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      if (document.body.classList.contains('light-theme')) {
        document.body.className = 'dark-theme';
      } else {
        document.body.className = 'light-theme';
      }
    });
  }
});