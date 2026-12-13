/**
 * Shared cinematic backdrop for darknet scenes.
 */
export function addBackdrop(scene, textureKey, alpha = 0.55) {
    const w = scene.scale.width;
    const h = scene.scale.height;

    if (scene.textures.exists(textureKey)) {
        const img = scene.add.image(w / 2, h / 2, textureKey);
        img.setDisplaySize(w, h);
        img.setAlpha(alpha);
        img.setDepth(-20);
    }

    const veil = scene.add.rectangle(w / 2, h / 2, w, h, 0x000000, 0.42);
    veil.setDepth(-19);
    return veil;
}
