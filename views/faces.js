// Where a portrait's face is, and which file to show.
//
// Most portraits now have a square thumbnail cut around the detected face (tools/face_thumbs.py), so the
// circle needs no panning at all -- the face is already in the middle of the file. That is the only way to
// fix one that sits off to the left or right: every portrait in photos/ is 4:5, and a square crop of a 4:5
// picture has no horizontal overflow, so a stylesheet can pan up and down a little and sideways not at all.
//
// Anyone the face detector could not find keeps their original picture and the pan measured by eye.
(function () {
  const D = typeof PHOTO_CROPS !== "undefined" ? PHOTO_CROPS : { crops: {}, thumbs: [] };
  const THUMBED = new Set(D.thumbs || []);

  // The file to show in a round thumbnail: the face-centred cut where there is one.
  window.HMthumb = function (pid, src) {
    if (!src) return src;
    return THUMBED.has(pid) ? src.replace(/^photos\//, "photos/thumbs/") : src;
  };

  // The inline style that frames it. A face-centred cut needs none.
  window.HMface = function (pid) {
    if (THUMBED.has(pid)) return "";
    const c = (D.crops || {})[pid] || D.default || { y: 20 };
    return `object-position:50% ${c.y}%;`;
  };
})();
