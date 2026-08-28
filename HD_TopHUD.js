//=============================================================================
// HD_TopHUD.js
//=============================================================================

/*:
 * @target MZ
 * @plugindesc [v7.2] Custom Top HUD, Menu, & Bottom Icon Buttons via Parameters.
 * @author Mansekai_Project
 *
 * @param goldWidth
 * @text Gold Box Width
 * @type number
 * @default 130
 *
 * @param goldHeight
 * @text Gold Box Height
 * @type number
 * @default 52
 *
 * @param partyWidth
 * @text Party Box Width
 * @type number
 * @default 250
 *
 * @param partyHeight
 * @text Party Box Height
 * @type number
 * @default 92
 *
 * @param mapIconIndex
 * @text Location Icon Index
 * @parent 
 * @type number
 * @default 76
 * @desc Nomor icon dari IconSet untuk tombol Location/Peta di atas.
 *
 * @param loveIconIndex
 * @text Love Icon Index
 * @type number
 * @default 77
 * @desc Nomor icon dari IconSet untuk tombol Love/Afinitas di tengah.
 *
 * @param bookIconIndex
 * @text Book Icon Index
 * @type number
 * @default 192
 * @desc Nomor icon dari IconSet untuk tombol Buku/Catalog di bawah.
 *
 * @help
 * ============================================================================
 * Mansekai_Project - Custom Top HUD & Bottom Floating Buttons
 * ============================================================================
 * Tombol di pojok kanan bawah sekarang menggunakan Icon Index dari IconSet
 * yang bisa diatur langsung melalui Parameter Plugin.
 * ============================================================================
 */

(() => {
    'use strict';

    const PLUGIN_NAME = 'HD_TopHUD';
    const raw = PluginManager.parameters(PLUGIN_NAME);

    const GOLD_W = Number(raw.goldWidth || 130);
    const GOLD_H = Number(raw.goldHeight || 52);
    const PARTY_W = Number(raw.partyWidth || 250);
    const PARTY_H = Number(raw.partyHeight || 92);

    const MAP_ICON = Number(raw.mapIconIndex || 76);
    const LOVE_ICON = Number(raw.loveIconIndex || 77);
    const BOOK_ICON = Number(raw.bookIconIndex || 192);

    function paintVNPanel(bitmap, BORDER_COLOR) {
        const w = bitmap.width, h = bitmap.height;
        const ctx = bitmap.context;
        const pad = 12;
        ctx.clearRect(0, 0, w, h);
        ctx.save();

        const rx = pad, ry = pad, rw = w - pad * 2, rh = h - pad * 2;
        const cut = 14;
        const path = () => {
            ctx.beginPath();
            ctx.moveTo(rx + cut, ry);
            ctx.lineTo(rx + rw - cut, ry);
            ctx.lineTo(rx + rw, ry + cut);
            ctx.lineTo(rx + rw, ry + rh - cut);
            ctx.lineTo(rx + rw - cut, ry + rh);
            ctx.lineTo(rx + cut, ry + rh);
            ctx.lineTo(rx, ry + rh - cut);
            ctx.lineTo(rx, ry + cut);
            ctx.closePath();
        };

        path();
        ctx.shadowColor = '#000000';
        ctx.shadowBlur = 15;
        ctx.fillStyle = 'rgba(5,5,8,0.98)';
        ctx.fill();
        ctx.shadowBlur = 0;

        path();
        ctx.lineWidth = 2;
        ctx.strokeStyle = BORDER_COLOR;
        ctx.stroke();

        const inset = 6;
        ctx.beginPath();
        ctx.moveTo(rx + cut + inset, ry + inset);
        ctx.lineTo(rx + rw - cut - inset, ry + inset);
        ctx.lineTo(rx + rw - inset, ry + cut + inset);
        ctx.lineTo(rx + rw - inset, ry + rh - cut - inset);
        ctx.lineTo(rx + rw - cut - inset, ry + rh - inset);
        ctx.lineTo(rx + cut + inset, ry + rh - inset);
        ctx.lineTo(rx + inset, ry + rh - cut - inset);
        ctx.lineTo(rx + inset, ry + cut + inset);
        ctx.closePath();
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.5;
        ctx.stroke();
        ctx.globalAlpha = 1;

        ctx.restore();
        if (typeof bitmap._setDirty === 'function') bitmap._setDirty();
        else bitmap._dirty = true;
    }

    const _Window_Base_resetFontSettings = Window_Base.prototype.resetFontSettings;
    Window_Base.prototype.resetFontSettings = function() {
        _Window_Base_resetFontSettings.call(this);
        this.contents.fontFace = 'Georgia, serif';
        this.contents.textColor = '#f2e2b6';
    };

    const _Window_Base_initialize = Window_Base.prototype.initialize;
    Window_Base.prototype.initialize = function(rect) {
        _Window_Base_initialize.call(this, rect);
        this.opacity = 0;
        this.backOpacity = 0;
        this.contentsOpacity = 255;
    };

    const _Window_Base_update = Window_Base.prototype.update;
    Window_Base.prototype.update = function() {
        _Window_Base_update.call(this);
        this.opacity = 0;
        this.backOpacity = 0;
        
        if (this.width > 300 && this.height > 200) {
            if (!this._customBg) {
                this._customBg = new Sprite();
                this.addChildAt(this._customBg, 0);
            }
            if (!this._lastW || this._lastW !== this.width || this._lastH !== this.height) {
                this._lastW = this.width;
                this._lastH = this.height;
                const bmp = new Bitmap(this.width + 24, this.height + 24);
                paintVNPanel(bmp, '#c9a24bff');
                this._customBg.bitmap = bmp;
                this._customBg.x = -12;
                this._customBg.y = -12;
            }
        }
        if (this.contents && this.contents.fontFace !== 'Georgia, serif') {
            this.contents.fontFace = 'Georgia, serif';
        }
    };


    //-------------------------------------------------------------------------
    // 1. CUSTOM GOLD WINDOW (TOP-LEFT)[cite: 1]
    //-------------------------------------------------------------------------
    function Window_CustomGold() {
        this.initialize(...arguments);
    }
    Window_CustomGold.prototype = Object.create(Window_Gold.prototype);
    Window_CustomGold.prototype.constructor = Window_CustomGold;

    Window_CustomGold.prototype.initialize = function(rect) {
        Window_Gold.prototype.initialize.call(this, rect);
        this.opacity = 0;
        this.backOpacity = 0;
        this.createCustomBackground();
    };

    Window_CustomGold.prototype.createCustomBackground = function() {
        if (!this._bgSprite) {
            this._bgSprite = new Sprite();
            this.addChildAt(this._bgSprite, 0);
        }
        const pad = 12;
        const bitmap = new Bitmap(this.width + pad * 2, this.height + pad * 2);
        paintVNPanel(bitmap, '#c9a24bff');
        this._bgSprite.bitmap = bitmap;
        this._bgSprite.x = -pad;
        this._bgSprite.y = -pad;
    };

    Window_CustomGold.prototype.update = function() {
        Window_Gold.prototype.update.call(this);
        this.opacity = 0;
        this.backOpacity = 0;
        this.visible = !$gameMessage.isBusy();
    };


    //-------------------------------------------------------------------------
    // 2. CLEAN INTERACTIVE PARTY WINDOW (TOP-RIGHT)[cite: 1]
    //-------------------------------------------------------------------------
    function Window_TopPartyCustom() {
        this.initialize(...arguments);
    }
    Window_TopPartyCustom.prototype = Object.create(Window_Base.prototype);
    Window_TopPartyCustom.prototype.constructor = Window_TopPartyCustom;

    Window_TopPartyCustom.prototype.initialize = function(rect) {
        Window_Base.prototype.initialize.call(this, rect);
        this.opacity = 0;
        this.backOpacity = 0;
        this._currentIndex = 0;
        this.createCustomBackground();
        this.refresh();
    };

    Window_TopPartyCustom.prototype.createCustomBackground = function() {
        if (!this._bgSprite) {
            this._bgSprite = new Sprite();
            this.addChildAt(this._bgSprite, 0);
        }
        const pad = 12;
        const bitmap = new Bitmap(this.width + pad * 2, this.height + pad * 2);
        paintVNPanel(bitmap, '#c9a24bff');
        this._bgSprite.bitmap = bitmap;
        this._bgSprite.x = -pad;
        this._bgSprite.y = -pad;
    };

    Window_TopPartyCustom.prototype.refresh = function() {
        this.contents.clear();
        const members = $gameParty.members();
        if (members.length > 0) {
            if (this._currentIndex >= members.length) {
                this._currentIndex = 0;
            }
            const actor = members[this._currentIndex];
            const faceName = actor.faceName();
            const faceIndex = actor.faceIndex();
            const pw = ImageManager.faceWidth;
            const ph = ImageManager.faceHeight;
            const sw = Math.min(pw, 144);
            const sh = Math.min(ph, 144);
            const dx = 2, dy = 2;
            const faceSize = Math.max(32, this.contentsHeight() - 4);
            const sx = (faceIndex % 4) * pw + (pw - sw) / 2;
            const sy = Math.floor(faceIndex / 4) * ph + (ph - sh) / 2;
            
            const bitmap = ImageManager.loadFace(faceName);
            this.contents.blt(bitmap, sx, sy, sw, sh, dx, dy, faceSize, faceSize);
            
            const wx = faceSize + 10;
            const availableWidth = this.contentsWidth() - wx;
            
            this.contents.fontFace = 'Georgia, serif';
            this.contents.fontSize = 15;
            this.contents.textColor = '#f2e2b6';
            this.drawText(actor.name(), wx, 0, availableWidth, 'left');
            
            this.contents.fontSize = 13;
            this.contents.textColor = '#ffffff';
            this.drawText(`HP: ${actor.hp}/${actor.mhp}`, wx, 20, availableWidth, 'left');
            this.drawText(`MP: ${actor.mp}/${actor.mmp}`, wx, 38, availableWidth, 'left');
        }
    };

    Window_TopPartyCustom.prototype.update = function() {
        Window_Base.prototype.update.call(this);
        this.visible = !$gameMessage.isBusy();

        if (this.visible && TouchInput.isTriggered()) {
            const x = TouchInput.x;
            const y = TouchInput.y;
            const globalPos = this.toGlobal(new Point(0, 0));
            if (x >= globalPos.x && x <= globalPos.x + this.width && y >= globalPos.y && y <= globalPos.y + this.height) {
                SoundManager.playOk();
                TouchInput.clear();
                const members = $gameParty.members();
                if (members.length > 1) {
                    this._currentIndex = (this._currentIndex + 1) % members.length;
                    $gameParty.swapOrder(0, this._currentIndex);
                    this._currentIndex = 0;
                    $gamePlayer.refresh();
                    this.refresh();
                }
            }
        }

        if (Graphics.frameCount % 20 === 0) {
            this.refresh();
        }
    };


    //-------------------------------------------------------------------------
    // 3. TOMBOL KELUAR [ X ] KUSTOM[cite: 1]
    //-------------------------------------------------------------------------
    function Sprite_CloseButton() {
        this.initialize(...arguments);
    }
    Sprite_CloseButton.prototype = Object.create(Sprite.prototype);
    Sprite_CloseButton.prototype.constructor = Sprite_CloseButton;
    Sprite_CloseButton.prototype.initialize = function(sceneCallback) {
        Sprite.prototype.initialize.call(this);
        this._callback = sceneCallback;
        this.x = Graphics.width - 64;
        this.y = 16;
        this.createBitmap();
    };
    Sprite_CloseButton.prototype.createBitmap = function() {
        this.bitmap = new Bitmap(48, 48);
        paintVNPanel(this.bitmap, '#c9a24bff');
        this.bitmap.fontFace = 'Georgia, serif';
        this.bitmap.fontSize = 20;
        this.bitmap.textColor = '#f2e2b6';
        this.bitmap.drawText('X', 0, 2, 48, 40, 'center');
    };
    Sprite_CloseButton.prototype.update = function() {
        Sprite.prototype.update.call(this);
        if (TouchInput.isTriggered()) {
            const x = TouchInput.x;
            const y = TouchInput.y;
            const globalPos = this.toGlobal(new Point(0, 0));
            if (x >= globalPos.x && x <= globalPos.x + 48 && y >= globalPos.y && y <= globalPos.y + 48) {
                SoundManager.playCancel();
                TouchInput.clear();
                if (this._callback) this._callback();
            }
        }
    };


    //-------------------------------------------------------------------------
    // 4. UNIVERSAL SCENE BACKGROUND & CLOSE BUTTON INJECTOR[cite: 1]
    //-------------------------------------------------------------------------
    function applyUniversalVNStyle(sceneInstance) {
        if (!sceneInstance._solidBg) {
            sceneInstance._solidBg = new Sprite(new Bitmap(Graphics.width, Graphics.height));
            sceneInstance._solidBg.bitmap.fillAll('#050508');
            sceneInstance.addChildAt(sceneInstance._solidBg, 0);
        }
        if (!sceneInstance._closeButton) {
            sceneInstance._closeButton = new Sprite_CloseButton(() => {
                sceneInstance.popScene();
            });
            sceneInstance.addChild(sceneInstance._closeButton);
        }
    }

    const _Scene_Menu_create = Scene_Menu.prototype.create;
    Scene_Menu.prototype.create = function() {
        _Scene_Menu_create.call(this);
        applyUniversalVNStyle(this);
    };

    const _Scene_Item_create = Scene_Item.prototype.create;
    Scene_Item.prototype.create = function() {
        _Scene_Item_create.call(this);
        applyUniversalVNStyle(this);
    };

    const _Scene_Skill_create = Scene_Skill.prototype.create;
    Scene_Skill.prototype.create = function() {
        _Scene_Skill_create.call(this);
        applyUniversalVNStyle(this);
    };

    const _Scene_Equip_create = Scene_Equip.prototype.create;
    Scene_Equip.prototype.create = function() {
        _Scene_Equip_create.call(this);
        applyUniversalVNStyle(this);
    };

    const _Scene_Status_create = Scene_Status.prototype.create;
    Scene_Status.prototype.create = function() {
        _Scene_Status_create.call(this);
        applyUniversalVNStyle(this);
    };

    const _Scene_Options_create = Scene_Options.prototype.create;
    Scene_Options.prototype.create = function() {
        _Scene_Options_create.call(this);
        applyUniversalVNStyle(this);
    };

    const _Scene_Save_create = Scene_Save.prototype.create;
    Scene_Save.prototype.create = function() {
        Scene_Save.prototype.create(this);
        applyUniversalVNStyle(this);
    };


    //-------------------------------------------------------------------------
    // 5. FLOATING MENU DI MAP[cite: 1]
    //-------------------------------------------------------------------------
    function Sprite_FloatingMenu() {
        this.initialize(...arguments);
    }
    Sprite_FloatingMenu.prototype = Object.create(Sprite.prototype);
    Sprite_FloatingMenu.prototype.constructor = Sprite_FloatingMenu;
    Sprite_FloatingMenu.prototype.initialize = function() {
        Sprite.prototype.initialize.call(this);
        this.x = 24;
        this.y = Graphics.height - 64;
        this.isOpen = false;
        this.createBitmap();
        this.createSubButtons();
    };
    Sprite_FloatingMenu.prototype.createBitmap = function() {
        this.bitmap = new Bitmap(48, 48);
        paintVNPanel(this.bitmap, '#c9a24bff');
        this.bitmap.fontFace = 'Georgia, serif';
        this.bitmap.fontSize = 24;
        this.bitmap.textColor = '#f2e2b6';
        this.bitmap.drawText('...', 0, 2, 48, 36, 'center');
    };
    Sprite_FloatingMenu.prototype.createSubButtons = function() {
        this.subButtonsContainer = new Sprite();
        this.subButtonsContainer.visible = false;
        this.addChild(this.subButtonsContainer);

        const terms = $dataSystem.terms;
        const menuItems = [
            { label: TextManager.gameEnd ? TextManager.gameEnd : 'Exit Game', action: 'exit' },
            { label: TextManager.options ? TextManager.options : 'Options', scene: Scene_Options },
            { label: TextManager.save ? TextManager.save : 'Save', action: 'save' },
            { label: terms.formation ? terms.formation : 'Formation', action: 'menu' },
            { label: terms.status ? terms.status : 'Status', scene: Scene_Status },
            { label: terms.equip ? terms.equip : 'Equipment', scene: Scene_Equip },
            { label: terms.skill ? terms.skill : 'Skill', scene: Scene_Skill },
            { label: terms.item ? terms.item : 'Item', scene: Scene_Item }
        ];

        menuItems.forEach((item, index) => {
            const btn = new Sprite();
            const bmp = new Bitmap(210, 52);
            paintVNPanel(bmp, '#c9a24bff');
            bmp.fontFace = 'Georgia, serif';
            bmp.fontSize = 18;
            bmp.textColor = '#f2e2b6';
            bmp.drawText(item.label, 0, 8, 210, 36, 'center');
            btn.bitmap = bmp;
            btn.x = 0;
            btn.y = - (index + 1) * 58;
            btn.targetScene = item.scene || null;
            btn.actionType = item.action || null;
            this.subButtonsContainer.addChild(btn);
        });
    };
    Sprite_FloatingMenu.prototype.update = function() {
        Sprite.prototype.update.call(this);
        this.visible = !$gameMessage.isBusy();

        if (TouchInput.isTriggered() && this.visible) {
            const x = TouchInput.x;
            const y = TouchInput.y;
            const globalPos = this.toGlobal(new Point(0, 0));
            if (x >= globalPos.x && x <= globalPos.x + 48 && y >= globalPos.y && y <= globalPos.y + 48) {
                this.isOpen = !this.isOpen;
                this.subButtonsContainer.visible = this.isOpen;
                SoundManager.playCursor();
                TouchInput.clear();
                return;
            }

            if (this.isOpen) {
                for (const child of this.subButtonsContainer.children) {
                    const childGlobal = child.toGlobal(new Point(0, 0));
                    if (x >= childGlobal.x && x <= childGlobal.x + 210 && y >= childGlobal.y && y <= childGlobal.y + 52) {
                        SoundManager.playOk();
                        this.isOpen = false;
                        this.subButtonsContainer.visible = false;
                        TouchInput.clear();

                        if (child.targetScene) {
                            SceneManager.push(child.targetScene);
                        } else if (child.actionType === 'menu') {
                            SceneManager.push(Scene_Menu);
                        } else if (child.actionType === 'save') {
                            SceneManager.push(Scene_Save);
                        } else if (child.actionType === 'exit') {
                            SceneManager.goto(Scene_Title);
                        }
                        break;
                    }
                }
            }
        }
    };


    //-------------------------------------------------------------------------
    // 6. FLOATING STATS BUTTONS (KANAN BAWAH: BUKU, LOVE, & LOCATION MENGGUNAKAN ICONSET)
    //-------------------------------------------------------------------------
    function Sprite_FloatingStatsButtons() {
        this.initialize(...arguments);
    }
    Sprite_FloatingStatsButtons.prototype = Object.create(Sprite.prototype);
    Sprite_FloatingStatsButtons.prototype.constructor = Sprite_FloatingStatsButtons;

    Sprite_FloatingStatsButtons.prototype.initialize = function() {
        Sprite.prototype.initialize.call(this);
        this.x = Graphics.width - 64;
        this.y = Graphics.height - 64;
        this.createButtons();
    };

    // Helper untuk menggambar icon dari System/IconSet ke dalam tombol
    Sprite_FloatingStatsButtons.prototype.drawButtonIcon = function(bitmap, iconIndex) {
        const iconBitmap = ImageManager.loadSystem('IconSet');
        const pw = Window_Base._iconWidth || 32;
        const ph = Window_Base._iconHeight || 32;
        const sx = (iconIndex % 16) * pw;
        const sy = Math.floor(iconIndex / 16) * ph;
        
        // Posisikan icon di tengah-tengah panel berukuran 48x48
        const dx = (48 - pw) / 2;
        const dy = (48 - ph) / 2;

        iconBitmap.addLoadListener(() => {
            bitmap.blt(iconBitmap, sx, sy, pw, ph, dx, dy);
        });
    };

    Sprite_FloatingStatsButtons.prototype.createButtons = function() {
        // 1. Tombol Buku (Catalog Hero) - Paling Bawah
        this._bookButton = new Sprite();
        const bookBmp = new Bitmap(48, 48);
        paintVNPanel(bookBmp, '#c9a24bff');
        this.drawButtonIcon(bookBmp, BOOK_ICON);
        this._bookButton.bitmap = bookBmp;
        this._bookButton.x = 0;
        this._bookButton.y = 0;
        this.addChild(this._bookButton);

        // 2. Tombol Love (Afinitas Hero) - Di Tengah
        this._loveButton = new Sprite();
        const loveBmp = new Bitmap(48, 48);
        paintVNPanel(loveBmp, '#c9a24bff');
        this.drawButtonIcon(loveBmp, LOVE_ICON);
        this._loveButton.bitmap = loveBmp;
        this._loveButton.x = 0;
        this._loveButton.y = -58;
        this.addChild(this._loveButton);

        // 3. Tombol Location (Peta) - Paling Atas
        this._mapButton = new Sprite();
        const mapBmp = new Bitmap(48, 48);
        paintVNPanel(mapBmp, '#c9a24bff');
        this.drawButtonIcon(mapBmp, MAP_ICON);
        this._mapButton.bitmap = mapBmp;
        this._mapButton.x = 0;
        this._mapButton.y = -116;
        this.addChild(this._mapButton);
    };

    Sprite_FloatingStatsButtons.prototype.update = function() {
        Sprite.prototype.update.call(this);
        this.visible = !$gameMessage.isBusy();

        if (TouchInput.isTriggered() && this.visible) {
            const x = TouchInput.x;
            const y = TouchInput.y;

            // Klik Buku -> Catalog
            const bookGlobal = this._bookButton.toGlobal(new Point(0, 0));
            if (x >= bookGlobal.x && x <= bookGlobal.x + 48 && y >= bookGlobal.y && y <= bookGlobal.y + 48) {
                SoundManager.playOk();
                TouchInput.clear();
                if (typeof Scene_HeroCatalog !== 'undefined') {
                    SceneManager.push(Scene_HeroCatalog);
                }
                return;
            }

            // Klik Love -> Affinity
            const loveGlobal = this._loveButton.toGlobal(new Point(0, 0));
            if (x >= loveGlobal.x && x <= loveGlobal.x + 48 && y >= loveGlobal.y && y <= loveGlobal.y + 48) {
                SoundManager.playOk();
                TouchInput.clear();
                if (typeof Scene_HeroAffinity !== 'undefined') {
                    SceneManager.push(Scene_HeroAffinity);
                }
                return;
            }

            // Klik Location -> Peta
            const mapGlobal = this._mapButton.toGlobal(new Point(0, 0));
            if (x >= mapGlobal.x && x <= mapGlobal.x + 48 && y >= mapGlobal.y && y <= mapGlobal.y + 48) {
                SoundManager.playOk();
                    TouchInput.clear();
                if (typeof Scene_HeroMap !== 'undefined') {
                    SceneManager.push(Scene_HeroMap);
                } else {
                    console.log("Tombol Location diklik!");
                }
                return;
            }
        }
    };


    //-------------------------------------------------------------------------
    // INJEKSI KE MAP[cite: 1]
    //-------------------------------------------------------------------------
    const _SMap_createAllWindows = Scene_Map.prototype.createAllWindows;
    Scene_Map.prototype.createAllWindows = function() {
        _SMap_createAllWindows.call(this);

        if (!this._customGoldWindow) {
            const goldRect = new Rectangle(16, 16, GOLD_W, GOLD_H);
            this._customGoldWindow = new Window_CustomGold(goldRect);
            this.addChild(this._customGoldWindow);
        }

        if (!this._topPartyWindow) {
            const partyRect = new Rectangle(Graphics.width - PARTY_W - 16, 16, PARTY_W, PARTY_H);
            this._topPartyWindow = new Window_TopPartyCustom(partyRect);
            this.addChild(this._topPartyWindow);
        }

        if (!this._floatingMenu) {
            this._floatingMenu = new Sprite_FloatingMenu();
            this.addChild(this._floatingMenu);
        }

        if (!this._floatingStatsButtons) {
            this._floatingStatsButtons = new Sprite_FloatingStatsButtons();
            this.addChild(this._floatingStatsButtons);
        }
    };

    const _Scene_Map_callMenu = Scene_Map.prototype.callMenu;
    Scene_Map.prototype.callMenu = function() {
        SoundManager.playOk();
        SceneManager.push(Scene_Menu);
    };

})();