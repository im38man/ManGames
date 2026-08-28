//=============================================================================
// HD_ExtraWalkFrames.js
//=============================================================================

/*:
 * @target MZ
 * @plugindesc [v1.0] Dukungan sprite karakter dengan jumlah frame jalan custom
 * (4 frame per arah atau lebih), bukan cuma 3 frame default RPG Maker MZ.
 * @author Mansekai_Project
 *
 * @param defaultFrameCount
 * @text Default Frame Count
 * @desc Jumlah frame dipakai kalau nama file tidak ada tag [N]. Standar RPG Maker = 3.
 * @type number
 * @min 2
 * @default 3
 *
 * @param animationStyle
 * @text Animation Style
 * @desc Sequential = 1-2-3-4-1-2-3-4 (muter terus). Bounce = 1-2-3-4-3-2 (bolak-balik).
 * @type select
 * @option Sequential
 * @value sequential
 * @option Bounce
 * @value bounce
 * @default sequential
 *
 * @help HD_ExtraWalkFrames.js
 *
 * === CARA PAKAI ===
 *
 * 1. Siapkan sprite sheet karakter formatnya: 4 baris dari atas ke bawah
 *    (Bawah, Kiri, Kanan, Atas — urutan sama kayak referensi kamu), dan
 *    N kolom dari kiri ke kanan (misal 4 kolom = 4 frame jalan per arah).
 *
 * 2. Nama file HARUS diawali tanda "$" (format big character/single sprite
 *    bawaan RPG Maker MZ), lalu kasih tag [N] di akhir nama (sebelum .png)
 *    buat kasih tau plugin ini ada berapa frame di file itu. Contoh:
 *
 *      $Miko[4].png     -> 4 frame per arah
 *      $Raizen[6].png   -> 6 frame per arah
 *      $NPC.png         -> tanpa tag, pakai Default Frame Count (standar 3)
 *
 * 3. Taruh file PNG itu di folder img/characters/ seperti biasa. Di event
 *    atau database Actor, pilih file itu (nama lengkap dengan "$" dan tag
 *    [N]-nya) sebagai Character Image seperti biasa lewat file picker.
 *
 * 4. Selesai — otomatis jalan, tidak perlu plugin command apa-apa.
 *
 * Catatan: ini hanya berlaku untuk sprite format "$" (single big character).
 * Sheet karakter biasa (grid 8 karakter, 3 frame x 4 arah per karakter)
 * tidak terpengaruh dan tetap jalan normal seperti biasa.
 */

(() => {
    'use strict';

    const PLUGIN_NAME = 'HD_ExtraWalkFrames';
    const params = PluginManager.parameters(PLUGIN_NAME);
    const DEFAULT_FRAMES = Math.max(2, Number(params.defaultFrameCount || 3));
    const STYLE = params.animationStyle || 'sequential';

    function parseFrameCount(name) {
        if (!name) return DEFAULT_FRAMES;
        const m = name.match(/\[(\d+)\]/);
        return m ? Math.max(2, Number(m[1])) : DEFAULT_FRAMES;
    }

    //-------------------------------------------------------------------------
    // Simpan jumlah frame per karakter berdasarkan nama file
    //-------------------------------------------------------------------------
    const _GCB_setImage = Game_CharacterBase.prototype.setImage;
    Game_CharacterBase.prototype.setImage = function(characterName, characterIndex) {
        _GCB_setImage.call(this, characterName, characterIndex);
        this._hdFrameCount = parseFrameCount(characterName);
    };

    Game_CharacterBase.prototype.hdMaxPattern = function() {
        return this._hdFrameCount || DEFAULT_FRAMES;
    };

    //-------------------------------------------------------------------------
    // Ganti siklus animasi kalau frame count bukan default 3
    //-------------------------------------------------------------------------
    const _GCB_pattern = Game_CharacterBase.prototype.pattern;
    Game_CharacterBase.prototype.pattern = function() {
        const n = this.hdMaxPattern();
        if (!this._isBigCharacter || n === 3) return _GCB_pattern.call(this);
        if (STYLE === 'bounce') {
            const cycle = Math.max(1, n * 2 - 2);
            const p = this._pattern % cycle;
            return p < n ? p : cycle - p;
        }
        return this._pattern % n;
    };

    const _GCB_maxPattern = Game_CharacterBase.prototype.maxPattern;
    Game_CharacterBase.prototype.maxPattern = function() {
        const n = this.hdMaxPattern();
        if (!this._isBigCharacter || n === 3) return _GCB_maxPattern.call(this);
        return STYLE === 'bounce' ? Math.max(1, n * 2 - 2) : n;
    };

    //-------------------------------------------------------------------------
    // Potong sprite sheet sesuai jumlah kolom (frame) yang sebenarnya
    //-------------------------------------------------------------------------
    const _SC_patternWidth = Sprite_Character.prototype.patternWidth;
    Sprite_Character.prototype.patternWidth = function() {
        if (this._tileId <= 0 && this._isBigCharacter && this._character && this._character.hdMaxPattern) {
            const n = this._character.hdMaxPattern();
            if (n !== 3) return this.bitmap.width / n;
        }
        return _SC_patternWidth.call(this);
    };

})();
