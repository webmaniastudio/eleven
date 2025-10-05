document.addEventListener('DOMContentLoaded', () => {

    // --- بخش منو و اسلایدر ---
    const swiper = new Swiper('.swiper', {
        effect: 'coverflow',
        grabCursor: true,
        centeredSlides: true,
        slidesPerView: 'auto',
        loop: true, // به صورت پیشفرض فعال است
        coverflowEffect: {
            rotate: 20,
            stretch: 0,
            depth: 250,
            modifier: 1,
            slideShadows: true,
        },
        pagination: {
            el: '.swiper-pagination',
            clickable: true,
        },
        navigation: {
            nextEl: '.swiper-button-next',
            prevEl: '.swiper-button-prev',
        },
    });

    // --- منطق نهایی و ضد-باگ برای فیلتر ---

    const filterButtons = document.querySelectorAll('.filter-btn');
    const swiperWrapper = document.querySelector('.swiper-wrapper');
    const allSlides = Array.from(swiperWrapper.children);

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const filter = button.dataset.filter;
            const filteredSlides = (filter === 'all') 
                ? allSlides 
                : allSlides.filter(slide => slide.dataset.category === filter);

            swiperWrapper.innerHTML = '';
            filteredSlides.forEach(slide => {
                swiperWrapper.appendChild(slide.cloneNode(true)); // از کلون استفاده میکنیم تا اسلاید اصلی دست نخورده بماند
            });

            // --- بخش کلیدی و هوشمند برای مدیریت loop ---
            // یک عدد منطقی برای حداقل اسلایدها جهت فعال بودن لوپ (مثلا 3 یا 4)
            const minSlidesForLoop = 3; 

            if (filteredSlides.length > minSlidesForLoop) {
                swiper.params.loop = true;
            } else {
                swiper.params.loop = false;
            }
            // --- پایان بخش کلیدی ---

            swiper.loopDestroy();
            swiper.loopCreate();
            swiper.update();
            swiper.slideTo(0, 0); // استفاده از slideTo به جای slideToLoop برای اطمینان از عملکرد در هر دو حالت
        });
    });


    // --- بخش مینی-گیم (بدون تغییر) ---
    // (کد بازی شما در اینجا بدون هیچ تغییری باقی می‌ماند)
    const gameTrigger = document.getElementById('game-trigger');
    const gameModal = document.getElementById('game-modal');
    const closeGameBtn = document.getElementById('close-game-btn');
    const canvas = document.getElementById('game-canvas');
    const ctx = canvas.getContext('2d');
    const gameOverlay = document.getElementById('game-overlay');
    const startGameBtn = document.getElementById('start-game-btn');
    const gameTitle = document.getElementById('game-title');
    const gameInstructions = document.getElementById('game-instructions');
    let player, obstacles, score, gameSpeed, isGameOver, animationFrameId;
    const playerImages = { sandwich: new Image(), burger: new Image(), hotdog: new Image(), };
    playerImages.sandwich.src = 'https://i.ibb.co/6r8vS0Z/sandwich1.png';
    playerImages.burger.src = 'https://i.ibb.co/hL4qBfN/burger1.png';
    playerImages.hotdog.src = 'https://i.ibb.co/k2DyyYt/sandwich2.png';
    const obstacleImages = { pickle: new Image(), tomato: new Image(), };
    obstacleImages.pickle.src = 'https://i.ibb.co/F8Y0myx/pickle.png';
    obstacleImages.tomato.src = 'https://i.ibb.co/bJCqQjF/tomato.png';
    function resizeCanvas() { const container = document.querySelector('.game-container'); canvas.width = container.clientWidth; canvas.height = container.clientHeight; }
    class Player { constructor(x, y, width, height, image) { this.x = x; this.y = y; this.width = width; this.height = height; this.image = image; this.dy = 0; this.jumpForce = 18; this.gravity = 0.9; this.isGrounded = false; } draw() { ctx.drawImage(this.image, this.x, this.y, this.width, this.height); } update() { this.y += this.dy; if (this.y + this.height < canvas.height - 20) { this.dy += this.gravity; this.isGrounded = false; } else { this.dy = 0; this.isGrounded = true; this.y = canvas.height - this.height - 20; } this.draw(); } jump() { if (this.isGrounded) { this.dy = -this.jumpForce; } } changeCharacter(score) { const level = Math.floor(score / 200); switch (level % 3) { case 1: this.image = playerImages.burger; break; case 2: this.image = playerImages.hotdog; break; default: this.image = playerImages.sandwich; break; } } }
    class Obstacle { constructor(x, y, width, height, image) { this.x = x; this.y = y; this.width = width; this.height = height; this.image = image; } draw() { ctx.drawImage(this.image, this.x, this.y, this.width, this.height); } update() { this.x -= gameSpeed; this.draw(); } }
    function initGame() { isGameOver = false; score = 0; gameSpeed = 6; obstacles = []; const playerSize = canvas.height * 0.15; player = new Player(50, canvas.height - playerSize - 20, playerSize, playerSize, playerImages.sandwich); spawnObstacle(); animate(); }
    let initialSpawnTimer = 200; let spawnTimer = initialSpawnTimer;
    function spawnObstacle() { const size = Math.random() * (canvas.height * 0.12 - canvas.height * 0.08) + canvas.height * 0.08; const type = Math.random() < 0.5 ? 'pickle' : 'tomato'; const image = obstacleImages[type]; const obstacle = new Obstacle(canvas.width + size, canvas.height - size - 20, size, size, image); obstacles.push(obstacle); }
    function drawScore() { ctx.fillStyle = '#ff8c00'; ctx.font = '30px Lalezar'; ctx.textAlign = 'left'; ctx.fillText(`امتیاز: ${Math.floor(score)}`, 20, 40); }
    function drawGround() { ctx.fillStyle = '#ff8c00'; ctx.fillRect(0, canvas.height - 20, canvas.width, 20); }
    function animate() { if (isGameOver) return; animationFrameId = requestAnimationFrame(animate); ctx.clearRect(0, 0, canvas.width, canvas.height); drawGround(); player.update(); player.changeCharacter(score); spawnTimer--; if (spawnTimer <= 0) { spawnObstacle(); spawnTimer = initialSpawnTimer - (gameSpeed * 8); if (spawnTimer < 60) spawnTimer = 60; } obstacles.forEach((obstacle, index) => { obstacle.update(); if (obstacle.x + obstacle.width < 0) { obstacles.splice(index, 1); } if (player.x < obstacle.x + obstacle.width && player.x + player.width > obstacle.x && player.y < obstacle.y + obstacle.height && player.y + player.height > obstacle.y) { endGame(); } }); score += 0.1; gameSpeed += 0.002; drawScore(); }
    function endGame() { isGameOver = true; cancelAnimationFrame(animationFrameId); gameOverlay.style.display = 'flex'; gameTitle.textContent = 'باختی!'; gameInstructions.textContent = `امتیاز نهایی شما: ${Math.floor(score)}`; startGameBtn.textContent = 'دوباره؟'; }
    gameTrigger.addEventListener('click', () => { gameModal.classList.add('visible'); resizeCanvas(); });
    closeGameBtn.addEventListener('click', () => { gameModal.classList.remove('visible'); if (!isGameOver) { endGame(); } gameOverlay.style.display = 'flex'; gameTitle.textContent = 'ساندویچ دونده!'; gameInstructions.textContent = 'برای پرش کلیک کنید یا فاصله (Space) را بزنید'; startGameBtn.textContent = 'شروع بازی'; });
    startGameBtn.addEventListener('click', () => { gameOverlay.style.display = 'none'; initGame(); });
    window.addEventListener('resize', resizeCanvas);
    canvas.addEventListener('click', () => player && player.jump());
    window.addEventListener('keydown', (e) => { if (e.code === 'Space' && gameModal.classList.contains('visible') && !isGameOver) { e.preventDefault(); player.jump(); } });
});