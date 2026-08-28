//=============================================================================
// HD_herolist.js
//=============================================================================

/*:
 * @target MZ
 * @plugindesc [v1.0] Hero Catalog & Affinity System integration for Mansekai_Project.
 * @author Mansekai_Project
 *
 * @help
 * ============================================================================
 * Mansekai_Project - Hero Catalog & Affinity System
 * ============================================================================
 * Plugin khusus untuk Scene Catalog Hero dan Afinitas Hero.
 * ============================================================================
 */

(() => {
    'use strict';

    // -------------------------------------------------------------------------
    // 1. SCENE CATALOG HERO (Buku)
    // -------------------------------------------------------------------------
    function Scene_HeroCatalog() {
        this.initialize(...arguments);
    }

    Scene_HeroCatalog.prototype = Object.create(Scene_MenuBase.prototype);
    Scene_HeroCatalog.prototype.constructor = Scene_HeroCatalog;

    Scene_HeroCatalog.prototype.initialize = function() {
        Scene_MenuBase.prototype.initialize.call(this);
    };

    Scene_HeroCatalog.prototype.create = function() {
        Scene_MenuBase.prototype.create.call(this);
        this.createBackground();
        this.createWindowLayer();
        this.createCustomWindows();
    };

    Scene_HeroCatalog.prototype.createBackground = function() {
        this._solidBg = new Sprite(new Bitmap(Graphics.width, Graphics.height));
        this._solidBg.bitmap.fillAll('#050508');
        this.addChild(this._solidBg);
    };

    Scene_HeroCatalog.prototype.createCustomWindows = function() {
        const rect = new Rectangle(Graphics.width / 2 - 250, Graphics.height / 2 - 150, 500, 300);
        this._catalogWindow = new Window_Base(rect);
        this._catalogWindow.opacity = 0;
        this._catalogWindow.backOpacity = 0;
        
        this._catalogWindow.contents.fontFace = 'Georgia, serif';
        this._catalogWindow.contents.fontSize = 24;
        this._catalogWindow.contents.textColor = '#f2e2b6';
        this._catalogWindow.drawText('--- HERO CATALOG ---', 0, 20, 500, 'center');
        
        this._catalogWindow.contents.fontSize = 16;
        this._catalogWindow.contents.textColor = '#ffffff';
        this._catalogWindow.drawText('Daftar hero yang telah terbuka akan muncul di sini.', 0, 80, 500, 'center');

        this.addChild(this._catalogWindow);

        if (typeof Sprite_CloseButton === 'function') {
            this._closeButton = new Sprite_CloseButton(() => {
                this.popScene();
            });
            this.addChild(this._closeButton);
        }
    };


    // -------------------------------------------------------------------------
    // 2. SCENE AFINITAS HERO (Love)
    // -------------------------------------------------------------------------
    function Scene_HeroAffinity() {
        this.initialize(...arguments);
    }

    Scene_HeroAffinity.prototype = Object.create(Scene_MenuBase.prototype);
    Scene_HeroAffinity.prototype.constructor = Scene_HeroAffinity;

    Scene_HeroAffinity.prototype.initialize = function() {
        Scene_MenuBase.prototype.initialize.call(this);
    };

    Scene_HeroAffinity.prototype.create = function() {
        Scene_MenuBase.prototype.create.call(this);
        this.createBackground();
        this.createWindowLayer();
        this.createCustomWindows();
    };

    Scene_HeroAffinity.prototype.createBackground = function() {
        this._solidBg = new Sprite(new Bitmap(Graphics.width, Graphics.height));
        this._solidBg.bitmap.fillAll('#050508');
        this.addChild(this._solidBg);
    };

    Scene_HeroAffinity.prototype.createCustomWindows = function() {
        const rect = new Rectangle(Graphics.width / 2 - 250, Graphics.height / 2 - 150, 500, 300);
        this._affinityWindow = new Window_Base(rect);
        this._affinityWindow.opacity = 0;
        this._affinityWindow.backOpacity = 0;
        
        this._affinityWindow.contents.fontFace = 'Georgia, serif';
        this._affinityWindow.contents.fontSize = 24;
        this._affinityWindow.contents.textColor = '#f2e2b6';
        this._affinityWindow.drawText('--- HERO AFFINITY ---', 0, 20, 500, 'center');
        
        this._affinityWindow.contents.fontSize = 16;
        this._affinityWindow.contents.textColor = '#ffffff';
        this._affinityWindow.drawText('Level hubungan dan kedekatan dengan hero.', 0, 80, 500, 'center');

        this.addChild(this._affinityWindow);

        if (typeof Sprite_CloseButton === 'function') {
            this._closeButton = new Sprite_CloseButton(() => {
                this.popScene();
            });
            this.addChild(this._closeButton);
        }
    };

    window.Scene_HeroCatalog = Scene_HeroCatalog;
    window.Scene_HeroAffinity = Scene_HeroAffinity;

})();