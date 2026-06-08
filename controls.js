class Controls {
    constructor() {
        this.moveVector = { x: 0, y: 0 };
        this.isJumping = false;
        this.isAttacking = false;

        this.initJoystick();
        this.initButtons();
        this.initKeyboard();
    }

    initJoystick() {
        const zone = document.getElementById('joystick-zone');
        this.joystick = nipplejs.create({
            zone: zone,
            mode: 'static',
            position: { left: '50%', top: '50%' },
            color: 'white',
            size: 100
        });

        this.joystick.on('move', (evt, data) => {
            // angle and distance to normalize vector
            const angle = data.angle.radian;
            const distance = Math.min(data.distance / 50, 1); // Normalize 0 to 1
            this.moveVector.x = Math.cos(angle) * distance;
            this.moveVector.y = Math.sin(angle) * distance;
        });

        this.joystick.on('end', () => {
            this.moveVector.x = 0;
            this.moveVector.y = 0;
        });
    }

    initButtons() {
        const jumpBtn = document.getElementById('btn-jump');
        const attackBtn = document.getElementById('btn-attack');

        // Touch/mouse events for Jump
        const handleJumpStart = (e) => { e.preventDefault(); this.isJumping = true; jumpBtn.classList.add('active'); };
        const handleJumpEnd = (e) => { e.preventDefault(); this.isJumping = false; jumpBtn.classList.remove('active'); };
        
        jumpBtn.addEventListener('mousedown', handleJumpStart);
        jumpBtn.addEventListener('touchstart', handleJumpStart, {passive: false});
        jumpBtn.addEventListener('mouseup', handleJumpEnd);
        jumpBtn.addEventListener('mouseleave', handleJumpEnd);
        jumpBtn.addEventListener('touchend', handleJumpEnd, {passive: false});

        // Touch/mouse events for Attack
        const handleAttackStart = (e) => { e.preventDefault(); this.isAttacking = true; attackBtn.classList.add('active'); };
        const handleAttackEnd = (e) => { e.preventDefault(); this.isAttacking = false; attackBtn.classList.remove('active'); };

        attackBtn.addEventListener('mousedown', handleAttackStart);
        attackBtn.addEventListener('touchstart', handleAttackStart, {passive: false});
        attackBtn.addEventListener('mouseup', handleAttackEnd);
        attackBtn.addEventListener('mouseleave', handleAttackEnd);
        attackBtn.addEventListener('touchend', handleAttackEnd, {passive: false});
    }

    initKeyboard() {
        // Fallback for desktop testing
        this.keys = { w: false, a: false, s: false, d: false };
        window.addEventListener('keydown', (e) => {
            if(this.keys.hasOwnProperty(e.key.toLowerCase())) {
                this.keys[e.key.toLowerCase()] = true;
                this.updateKeyboardVector();
            }
            if(e.code === 'Space') this.isJumping = true;
            if(e.code === 'KeyF') this.isAttacking = true;
        });
        window.addEventListener('keyup', (e) => {
            if(this.keys.hasOwnProperty(e.key.toLowerCase())) {
                this.keys[e.key.toLowerCase()] = false;
                this.updateKeyboardVector();
            }
            if(e.code === 'Space') this.isJumping = false;
            if(e.code === 'KeyF') this.isAttacking = false;
        });
    }

    updateKeyboardVector() {
        // Only override if joystick is not active
        if (this.moveVector.x === 0 && this.moveVector.y === 0 || this.isKeyboardActive()) {
            let x = 0;
            let y = 0;
            if (this.keys.w) y += 1;
            if (this.keys.s) y -= 1;
            if (this.keys.a) x -= 1;
            if (this.keys.d) x += 1;
            
            // Normalize
            if (x !== 0 || y !== 0) {
                const length = Math.sqrt(x*x + y*y);
                this.moveVector.x = x / length;
                this.moveVector.y = y / length;
            } else {
                this.moveVector.x = 0;
                this.moveVector.y = 0;
            }
        }
    }
    
    isKeyboardActive() {
        return this.keys.w || this.keys.a || this.keys.s || this.keys.d;
    }
}
