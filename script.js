
document.addEventListener('DOMContentLoaded', function() {
  function adjustBodyPadding() {
      const fixedTopHeight = document.querySelector('.fixed-top').offsetHeight; // Get the height of the fixed-top element
      document.body.style.paddingTop = fixedTopHeight + 'px'; // Set the body's padding-top to this height
  }
  adjustBodyPadding();
  window.addEventListener('resize', adjustBodyPadding);

  // Generic "Show more" collapsible list: used for both News and Selected Awards.
  function setupShowMore(config) {
    var toggleRow = document.getElementById(config.toggleRowId);
    var toggleBtn = document.getElementById(config.toggleBtnId);
    var list = document.getElementById(config.listId);

    if (!toggleRow || !toggleBtn || !list) return;

    var items = Array.prototype.slice.call(list.querySelectorAll('tr.' + config.itemClass));

    if (items.length <= config.visibleCount) {
      toggleRow.style.display = 'none';
      return;
    }

    var extraItems = items.slice(config.visibleCount);
    var fadeRow = items[config.visibleCount - 1];
    fadeRow.classList.add('news-fade');

    var contentRow = document.createElement('tr');
    var contentCell = document.createElement('td');
    contentCell.colSpan = 2;
    contentCell.style.padding = '0';
    var extraContent = document.createElement('div');
    extraContent.className = 'content';
    var innerTable = document.createElement('table');
    innerTable.style.cssText = 'width:100%;border:0px;border-spacing:0px;border-collapse:separate;margin-right:auto;margin-left:auto;';
    var innerBody = document.createElement('tbody');
    extraItems.forEach(function(row) { innerBody.appendChild(row); });
    innerTable.appendChild(innerBody);
    extraContent.appendChild(innerTable);
    contentCell.appendChild(extraContent);
    contentRow.appendChild(contentCell);
    fadeRow.insertAdjacentElement('afterend', contentRow);

    toggleBtn.addEventListener('click', function() {
      if (extraContent.style.maxHeight) {
        extraContent.style.maxHeight = null;
        toggleBtn.innerHTML = '&#9662; Show more';
        fadeRow.classList.add('news-fade');
      } else {
        extraContent.style.maxHeight = extraContent.scrollHeight + 'px';
        toggleBtn.innerHTML = '&#9652; Show less';
        fadeRow.classList.remove('news-fade');
      }
    });
  }

  setupShowMore({
    toggleRowId: 'news-toggle-row',
    toggleBtnId: 'news-toggle-btn',
    listId: 'news-list',
    itemClass: 'news-item',
    visibleCount: 6
  });

  setupShowMore({
    toggleRowId: 'awards-toggle-row',
    toggleBtnId: 'awards-toggle-btn',
    listId: 'selected-awards',
    itemClass: 'award-item',
    visibleCount: 4
  });

document.body.addEventListener('click', function(e) {
    if (e.target.classList.contains('collapsible')) {
        e.target.classList.toggle("active");
        var content = e.target.nextElementSibling;
        if (content.style.maxHeight) {
            content.style.maxHeight = null;
            if (e.target.getAttribute('data-type') === 'tldr') {
                e.target.innerHTML = 'TL;DR &#9656;'; // Right arrow
            }
        } else {
            content.style.maxHeight = content.scrollHeight + "px";
            if (e.target.getAttribute('data-type') === 'tldr') {
                e.target.innerHTML = 'TL;DR &#9662;'; // Down arrow
            }
        }
    }
});

    var copyButtons = document.querySelectorAll('.copy-btn');
    copyButtons.forEach(function(btn) {
        btn.addEventListener('click', function() {
            var copyTarget = document.querySelector(this.getAttribute('data-copy-target'));
            var range = document.createRange();
            range.selectNode(copyTarget);
            window.getSelection().addRange(range);

            try {
                var successful = document.execCommand('copy');
                if (successful) {
                    // Change button text to indicate copying
                    var originalText = this.textContent;
                    this.textContent = 'Copied!';
                    
                    // Revert the button text back after 2 seconds
                    setTimeout(() => {
                        this.textContent = originalText;
                    }, 2000);
                }
            } catch (err) {
                console.log('Oops, unable to copy');
            }

            window.getSelection().removeAllRanges();
      });
  });
});


function smoothScrollTo(element, duration, offset = 0) {
  const targetPosition = element.getBoundingClientRect().top + window.pageYOffset - offset;
  const startPosition = window.pageYOffset;
  const distance = targetPosition - startPosition;
  let startTime = null;

  function animation(currentTime) {
      if (startTime === null) startTime = currentTime;
      const timeElapsed = currentTime - startTime;
      const run = easeInOutQuad(timeElapsed, startPosition, distance, duration);
      window.scrollTo(0, run);
      if (timeElapsed < duration) requestAnimationFrame(animation);
  }

  function easeInOutQuad(t, b, c, d) {
      t /= d / 2;
      if (t < 1) return c / 2 * t * t + b;
      t--;
      return -c / 2 * (t * (t - 2) - 1) + b;
  }

  requestAnimationFrame(animation);
}

document.addEventListener("DOMContentLoaded", function() {
  const smoothScrollLinks = document.querySelectorAll('a[href^="#"]');
  const headerHeight = document.querySelector('.fixed-top').offsetHeight; // Adjust this selector based on your HTML

  smoothScrollLinks.forEach(link => {
      link.addEventListener('click', function(e) {
          e.preventDefault();
          const targetId = this.getAttribute('href');
          const targetSection = document.querySelector(targetId);

          if (targetSection) {
              smoothScrollTo(targetSection, 600, headerHeight); // Now passing the header height as an offset
          }
      });
  });
});