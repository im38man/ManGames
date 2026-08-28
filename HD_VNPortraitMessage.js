//=============================================================================
// HD_VNPortraitMessage.js
//=============================================================================

/*:
 * @target MZ
 * @plugindesc [v5.4] VN Box, Forced Multi-Line Flow & \br Control.
 * @author Mansekai_Project
 * @orderAfter HD_UI_Complete
 *
 * @param portraits
 * @text Character Portraits
 * @type struct<VNPortrait>[]
 * @default []
 *
 * @param keywords
 * @text Keyword Highlight
 * @type struct<VNKeyword>[]
 * @default []
 *
 * @param boxWidthPercent
 * @text Box Width (%)
 * @default 68
 *
 * @param boxHeightPercent
 * @text Box Height (%)
 * @default 85
 *
 * @param titleColor
 * @text Title Name Color
 * @default #f2e2b6
 *
 * @param borderColor
 * @text Border Color
 * @default #c9a24bff
 * 
 * @param fontFace
 * @text VN Font Face
 * @default Georgia, serif
 *
 * @help
 * === CARA PAKAI ===
 * 1. Di Show Text, tulis di AWAL: \VN[NamaKarakter]
 * 2. Turun baris pakai kode: \br (Bisa banyak baris ke bawah!)
 */

/*~struct~VNExpression:
 * @param key
 * @type string
 * @default normal
 * @param pictureFile
 * @type file
 * @dir img/pictures
 */

/*~struct~VNPortrait:
 * @param name
 * @type string
 * @param expressions
 * @type struct<VNExpression>[]
 * @default []
 */

/*~struct~VNKeyword:
 * @param keyword
 * @type string
 * @param color
 * @default 7ED957
 */

(() => {
    'use strict';

    const PLUGIN_NAME = 'HD_VNPortraitMessage';
    const raw = PluginManager.parameters(PLUGIN_NAME);

    const PORTRAITS = JSON.parse(raw.portraits || '[]').map(s => {
        const o = JSON.parse(s);
        const expressions = JSON.parse(o.expressions || '[]').map(es => {
            const eo = JSON.parse(es);
            return { key: eo.key || 'normal', pictureFile: eo.pictureFile || '' };
        });
        return { name: o.name || '', expressions };
    });
    
    const KEYWORDS = JSON.parse(raw.keywords || '[]').map(s => {
        const o = JSON.parse(s);
        return { keyword: o.keyword || '', color: (o.color || '7ED957').replace('#', '') };
    }).filter(k => k.keyword);

    const BOX_WIDTH_PCT = Number(raw.boxWidthPercent || 68) / 100;
    const BOX_HEIGHT_PCT = Number(raw.boxHeightPercent || 85) / 100;
    const TITLE_COLOR = String(raw.titleColor || '#f2e2b6');
    const BORDER_COLOR = String(raw.borderColor || '#c9a24bff');
    const FONT_FACE = String(raw.fontFace || 'Georgia, serif');
    
    const TITLE_FONT_SIZE = 30;
    const BODY_FONT_SIZE = 24;

    function findPortrait(name) {
        if (!name) return null;
        return PORTRAITS.find(p => p.name === name) || null;
    }

    function findExpressionFile(name, key) {
        const portrait = findPortrait(name);
        if (!portrait || portrait.expressions.length === 0) return null;
        const wanted = key ? portrait.expressions.find(e => e.key === key) : null;
        if (wanted) return wanted.pictureFile;
        const normal = portrait.expressions.find(e => e.key === 'normal');
        if (normal) return normal.pictureFile;
        return portrait.expressions[0].pictureFile;
    }

    function markBitmapDirty(bitmap) {
        if (!bitmap) return;
        if (typeof bitmap._setDirty === 'function') bitmap._setDirty();
        else if (bitmap.baseTexture && bitmap.baseTexture.update) bitmap.baseTexture.update();
        else bitmap._dirty = true;
    }

    //-------------------------------------------------------------------------
    // Portrait Sprite
    //-------------------------------------------------------------------------
    let vnSprite = null;
    let vnFade = 0;
    let vnCurrentFile = null;

    function ensureVNSprite() {
        if (!vnSprite || vnSprite._destroyed) {
            vnSprite = new Sprite();
            vnSprite.anchor.set(1, 1);
            vnSprite.x = Graphics.width;
            vnSprite.y = Graphics.height;
            vnSprite.opacity = 0;
            SceneManager._scene.addChild(vnSprite);
        }
        return vnSprite;
    }

    function showVNPortrait(pictureFile) {
        if (!pictureFile) return;
        const sprite = ensureVNSprite();
        if (vnCurrentFile !== pictureFile) {
            vnCurrentFile = pictureFile;
            const bmp = ImageManager.loadPicture(pictureFile);
            bmp.addLoadListener(() => {
                sprite.bitmap = bmp;
                const scale = Graphics.height / bmp.height;
                sprite.scale.set(scale, scale);
            });
        }
        vnFade = 1;
    }

    function hideVNPortrait() {
        vnFade = -1;
    }

    function updateVNPortrait() {
        if (!vnSprite) return;
        if (vnFade === 1) {
            vnSprite.opacity = Math.min(255, vnSprite.opacity + 25);
        } else if (vnFade === -1) {
            vnSprite.opacity = Math.max(0, vnSprite.opacity - 25);
            if (vnSprite.opacity === 0) vnCurrentFile = null;
        }
    }

    //-------------------------------------------------------------------------
    // Panel Custom Ornate
    //-------------------------------------------------------------------------
    function paintVNPanel(bitmap) {
        const w = bitmap.width, h = bitmap.height;
        const ctx = bitmap.context;
        const pad = 20;
        ctx.clearRect(0, 0, w, h);
        ctx.save();

        const rx = pad, ry = pad, rw = w - pad * 2, rh = h - pad * 2;
        const cut = 20;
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
        ctx.shadowBlur = 20;
        ctx.fillStyle = 'rgba(5,5,8,0.92)';
        ctx.fill();
        ctx.shadowBlur = 0;

        path();
        ctx.lineWidth = 2;
        ctx.strokeStyle = BORDER_COLOR;
        ctx.stroke();

        const inset = 8;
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

        const corners = [
            { x: rx, y: ry, dx: 1, dy: 1 },
            { x: rx + rw, y: ry, dx: -1, dy: 1 },
            { x: rx, y: ry + rh, dx: 1, dy: -1 },
            { x: rx + rw, y: ry + rh, dx: -1, dy: -1 }
        ];
        ctx.strokeStyle = BORDER_COLOR;
        ctx.lineWidth = 1.5;
        corners.forEach(c => {
            ctx.beginPath();
            ctx.moveTo(c.x + c.dx * cut, c.y);
            ctx.lineTo(c.x + c.dx * (cut + 14), c.y);
            ctx.moveTo(c.x, c.y + c.dy * cut);
            ctx.lineTo(c.x, c.y + c.dy * (cut + 14));
            ctx.stroke();
        });

        ctx.restore();
        markBitmapDirty(bitmap);
    }

    //-------------------------------------------------------------------------
    // Window_Message Core
    //-------------------------------------------------------------------------
    const _WM_initMembers = Window_Message.prototype.initMembers;
    Window_Message.prototype.initMembers = function() {
        _WM_initMembers.call(this);
        this._hdVNActive = false;
        this._hdVNName = null;
    };

    const _WM_startMessage = Window_Message.prototype.startMessage;
    Window_Message.prototype.startMessage = function() {
        const text = $gameMessage.allText();
        const m = /\\VN\[([^\]]*)\]/i.exec(text);
        this._hdVNActive = !!m;
        let expr = null;
        if (m) {
            const parts = m[1].split(',').map(s => s.trim());
            this._hdVNName = parts[0];
            expr = parts[1] || null;
        } else {
            this._hdVNName = null;
        }

        if (this._hdVNActive) {
            const file = findExpressionFile(this._hdVNName, expr);
            if (file) showVNPortrait(file);
        } else {
            hideVNPortrait();
        }

        _WM_startMessage.call(this);
    };

    const _WM_terminateMessage = Window_Message.prototype.terminateMessage;
    Window_Message.prototype.terminateMessage = function() {
        _WM_terminateMessage.call(this);
        hideVNPortrait();
    };

    const _WM_updatePlacement = Window_Message.prototype.updatePlacement;
    Window_Message.prototype.updatePlacement = function() {
        _WM_updatePlacement.call(this);
        if (this._hdVNActive) {
            const newWidth = Math.floor(Graphics.boxWidth * BOX_WIDTH_PCT);
            const newHeight = Math.floor(Graphics.boxHeight * BOX_HEIGHT_PCT);
            const nx = 32; 
            const ny = Math.floor((Graphics.boxHeight - newHeight) / 2);
            
            this.move(nx, ny, newWidth, newHeight);

            if (this._nameBoxWindow) {
                this._nameBoxWindow.hide();
            }
        }
    };

    const _WM_update = Window_Message.prototype.update;
    Window_Message.prototype.update = function() {
        _WM_update.call(this);
        updateVNPortrait();

        if (this._hdVNActive) {
            this.opacity = 0; 
            if (this._pauseSignSprite) this._pauseSignSprite.visible = false; 

            if (!this._hdVnBgSprite) {
                this._hdVnBgSprite = new Sprite();
                this.addChildAt(this._hdVnBgSprite, 0); 
            }
            this._hdVnBgSprite.visible = true;

            if (this._hdVnBgSprite._vWidth !== this.width || this._hdVnBgSprite._vHeight !== this.height) {
                this._hdVnBgSprite._vWidth = this.width;
                this._hdVnBgSprite._vHeight = this.height;
                const pad = 24;
                const bitmap = new Bitmap(this.width + pad * 2, this.height + pad * 2);
                paintVNPanel(bitmap);
                this._hdVnBgSprite.bitmap = bitmap;
                this._hdVnBgSprite.x = -pad;
                this._hdVnBgSprite.y = -pad;
            }
        } else {
            if (this._hdVnBgSprite) this._hdVnBgSprite.visible = false;
            this.opacity = $gameMessage.background() === 0 ? 255 : 0;
        }
    };

    const _WM_drawMessageFace = Window_Message.prototype.drawMessageFace;
    Window_Message.prototype.drawMessageFace = function() {
        if (this._hdVNActive) return; 
        if (_WM_drawMessageFace) _WM_drawMessageFace.call(this);
    };

    const _WM_newLineX = Window_Message.prototype.newLineX || Window_Base.prototype.newLineX;
    Window_Message.prototype.newLineX = function(textState) {
        if (this._hdVNActive) return 32; // Pastikan rata kiri (tidak center)
        return _WM_newLineX ? _WM_newLineX.call(this, textState) : 0;
    };

    const _WM_newPage = Window_Message.prototype.newPage;
    Window_Message.prototype.newPage = function(textState) {
        _WM_newPage.call(this, textState);
        
        if (this._hdVNActive) {
            textState.x = 32;
            textState.left = 32;
            textState.startX = 32;

            if (this._hdVNName) {
                this.contents.fontFace = FONT_FACE;
                this.contents.fontSize = TITLE_FONT_SIZE;
                this.contents.textColor = TITLE_COLOR;
                this.drawText(this._hdVNName, 0, 20, this.contentsWidth(), 'center');
                
                this.contents.fontSize = BODY_FONT_SIZE;
                drawDividerLine(this, this.contentsWidth() / 2, 68, this.contentsWidth() * 0.75);
                
                textState.y = 88; 
            } else {
                textState.y = 24;
            }
        }
    };

    function drawDividerLine(win, cx, y, width) {
        const ctx = win.contents.context;
        ctx.save();
        ctx.strokeStyle = BORDER_COLOR;
        ctx.globalAlpha = 0.7;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx - width / 2, y);
        ctx.lineTo(cx - 6, y);
        ctx.moveTo(cx + 6, y);
        ctx.lineTo(cx + width / 2, y);
        ctx.stroke();
        ctx.translate(cx, y);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = BORDER_COLOR;
        ctx.fillRect(-3, -3, 6, 6);
        ctx.restore();
        markBitmapDirty(win.contents);
    }

    const _WM_resetFontSettings = Window_Message.prototype.resetFontSettings || Window_Base.prototype.resetFontSettings;
    Window_Message.prototype.resetFontSettings = function() {
        _WM_resetFontSettings.call(this);
        if (this._hdVNActive) {
            this.contents.fontFace = FONT_FACE;
            this.contents.fontSize = BODY_FONT_SIZE;
        }
    };

    // MATIKAN TOTAL JEDA OTOMATIS BERDASARKAN JUMLAH BARIS
    Window_Message.prototype.canBreakPage = function(textState) {
        if (this._hdVNActive) {
            return false; // Matikan page break total agar teks bisa turun terus tanpa terpotong!
        }
        return Window_Base.prototype.canBreakPage.call(this, textState);
    };

    Window_Message.prototype.contentsHeight = function() {
        if (this._hdVNActive) {
            return 5000; // Kanvas teks sangat tinggi ke bawah
        }
        return Window_Selectable.prototype.contentsHeight.call(this);
    };

    Window_Message.prototype.numVisibleRows = function() {
        if (this._hdVNActive) return 50; // Kapasitas baris virtual dilepas total
        return 4;
    };

    //-------------------------------------------------------------------------
    // CUSTOM CHOICE BOX (DIBAWAH KOTAK OBROLAN, RATA KIRI)
    //-------------------------------------------------------------------------
    const _WChoices_updatePlacement = Window_ChoiceList.prototype.updatePlacement;
    Window_ChoiceList.prototype.updatePlacement = function() {
        _WChoices_updatePlacement.call(this);
        const msgWindow = SceneManager._scene._messageWindow;
        
        if (msgWindow && msgWindow._hdVNActive && $gameMessage.isChoice()) {
            this.x = msgWindow.x; // Sejajar pas di sisi kiri kotak obrolan VN
            this.y = msgWindow.y + msgWindow.height + 12; // Posisikan persis di bawah kotak obrolan VN
            this.width = Math.min(this.width, msgWindow.width); // Lebar menyesuaikan kotak VN
            this.visible = true;
        }
    };

    const _WChoices_updateBackground = Window_ChoiceList.prototype.updateBackground;
    Window_ChoiceList.prototype.updateBackground = function() {
        _WChoices_updateBackground.call(this);
        const msgWindow = SceneManager._scene._messageWindow;
        if (msgWindow && msgWindow._hdVNActive && $gameMessage.isChoice()) {
            this.opacity = 0;
            if (!this._hdChoiceBgSprite) {
                this._hdChoiceBgSprite = new Sprite();
                this.addChildAt(this._hdChoiceBgSprite, 0);
            }
            this._hdChoiceBgSprite.visible = true;

            if (this._hdChoiceBgSprite._vWidth !== this.width || this._hdChoiceBgSprite._vHeight !== this.height) {
                this._hdChoiceBgSprite._vWidth = this.width;
                this._hdChoiceBgSprite._vHeight = this.height;
                const pad = 24;
                const bitmap = new Bitmap(this.width + pad * 2, this.height + pad * 2);
                paintVNPanel(bitmap);
                this._hdChoiceBgSprite.bitmap = bitmap;
                this._hdChoiceBgSprite.x = -pad;
                this._hdChoiceBgSprite.y = -pad;
            }
        } else {
            if (this._hdChoiceBgSprite) this._hdChoiceBgSprite.visible = false;
        }
    };

    const _WChoices_resetFontSettings = Window_ChoiceList.prototype.resetFontSettings || Window_Base.prototype.resetFontSettings;
    Window_ChoiceList.prototype.resetFontSettings = function() {
        _WChoices_resetFontSettings.call(this);
        this.contents.fontFace = FONT_FACE;
        this.contents.fontSize = BODY_FONT_SIZE;
    };

    //-------------------------------------------------------------------------
    // PARSER ESCAPE CODE \br DAN RATA KIRI
    //-------------------------------------------------------------------------
    const _WM_convertEscapeCharacters = Window_Message.prototype.convertEscapeCharacters;
    Window_Message.prototype.convertEscapeCharacters = function(text) {
        text = text.replace(/\\br/g, '\n');

        text = text.replace(/#([a-zA-Z]+)\(([^)]+)\)/g, (match, colorName, innerText) => {
            const colors = {
                red: "FF4444", blue: "44AAFF", green: "7ED957", 
                yellow: "FFFF44", orange: "FFAA00", purple: "CC88FF",
                pink: "FF88CC", white: "FFFFFF", black: "000000", gray: "AAAAAA"
            };
            const hex = colors[colorName.toLowerCase()];
            return hex ? `\\HC[${hex}]${innerText}\\HC[end]` : match;
        });

        if (KEYWORDS.length > 0) {
            KEYWORDS.forEach(k => {
                const esc = k.keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                const re = new RegExp(esc, 'g');
                text = text.replace(re, `\\HC[${k.color}]${k.keyword}\\HC[end]`);
            });
        }
        return _WM_convertEscapeCharacters.call(this, text);
    };

    const _WM_processEscapeCharacter = Window_Message.prototype.processEscapeCharacter;
    Window_Message.prototype.processEscapeCharacter = function(code, textState) {
        if (code === 'VN') {
            this.obtainEscapeParamTextHD(textState);
            return;
        }
        if (code === 'DIV') {
            if (this.flushTextState) this.flushTextState(textState);
            const y = textState.y + this.lineHeight() / 2;
            drawDividerLine(this, this.contentsWidth() / 2, y, this.contentsWidth() * 0.6);
            textState.y += this.lineHeight() * 0.7;
            textState.x = 32;
            return;
        }
        if (code === 'HC') {
            if (this.flushTextState) this.flushTextState(textState);
            const param = this.obtainEscapeParamTextHD(textState);
            if (param === 'end') this.resetTextColor();
            else this.changeTextColor('#' + param.replace('#', ''));
            return;
        }
        if (code === 'EXP') {
            const key = this.obtainEscapeParamTextHD(textState);
            if (this._hdVNActive && this._hdVNName) {
                const file = findExpressionFile(this._hdVNName, key);
                if (file) showVNPortrait(file);
            }
            return;
        }
        _WM_processEscapeCharacter.call(this, code, textState);
    };

    const _WM_processNewLine = Window_Message.prototype.processNewLine;
    Window_Message.prototype.processNewLine = function(textState) {
        _WM_processNewLine.call(this, textState);
        if (this._hdVNActive) {
            textState.x = 32; // Paksa posisi teks baru mulai dari kiri (margin 32px)
        }
    };

    Window_Message.prototype.obtainEscapeParamTextHD = function(textState) {
        const regExp = /^\[([^\]]*)\]/;
        const arr = regExp.exec(textState.text.slice(textState.index));
        if (arr) {
            textState.index += arr[0].length;
            return arr[1];
        }
        return '';
    };

})();