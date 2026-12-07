// ТОЧКА ВХОДА: порядок запуска сайта.

// 1. Отрисовываем содержимое из данных
renderBrand();
renderHome();
renderWorks();
renderExperience();

// 2. Включаем поведение
initScrollBar();
initMenu();
initClicks();
initNameFit();

// 3. Открываем нужную вкладку (по адресу или «Главная»)
initRouter();
