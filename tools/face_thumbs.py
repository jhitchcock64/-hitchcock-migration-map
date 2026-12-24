"""Cut a square thumbnail around each portrait's face.

    python -I tools/face_thumbs.py            measure and write photos/thumbs/
    python -I tools/face_thumbs.py --report   measure only, change nothing

Why this exists (James, 2026-12-22): the round thumbnails were framing collars and chins. CSS alone cannot
fix it. Every portrait in photos/ is 4:5, and a square crop of a 4:5 picture has no horizontal overflow at
all, so object-position can pan up and down a little and sideways not at all -- a face that sits off-centre
in the file stays off-centre in the circle however the stylesheet is written. Enlarging with a transform was
tried too and made the low-resolution scans worse.

So the picture itself is re-cut: find the face, take a square around it with the eyes a little above centre,
and write that. Both axes and the head's size, in one step.

Faces are found with YuNet (pipeline/media/face_detection_yunet_2023mar.onnx, OpenCV model zoo, Apache 2.0).
OpenCV 5 dropped the old built-in cascades, so the model is committed beside the pipeline. Small and faint
scans are retried upscaled and with the contrast equalised before a portrait is given up on.

Anyone the detector cannot find keeps their uncropped picture and is listed in photo_crops.json under
"no_face", with the hand-placed pan that was measured by eye. Look at tools/contact_sheet.py afterwards:
a face detector is a good guide, not a guarantee, and this is still a judgement about how a person looks.
"""
import io, json, os, sys
import cv2
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL = os.path.join(ROOT, "pipeline", "media", "face_detection_yunet_2023mar.onnx")
OUT = os.path.join(ROOT, "photos", "thumbs")
SIDE = 480            # the thumbnail's size
HEAD_SHARE = 0.42     # how much of the square the detected face box should fill, top to bottom
EYE_LINE = 0.44       # where the face's centre sits down the square

def portraits():
    s = io.open(os.path.join(ROOT, "profiles.js"), encoding="utf-8").read()
    people = json.loads(s[s.index("{"):s.rindex("}") + 1])["people"]
    g = io.open(os.path.join(ROOT, "data.js"), encoding="utf-8").read()
    i = g.index("const GRAPH"); line = g[i:g.index("\n", i)]
    names = {k: v.get("name", "") for k, v in
             json.loads(line[line.index("{"):].rstrip().rstrip(";"))["people"].items()}
    out = {p: v["ph"][0] for p, v in people.items() if v.get("ph")}
    return out, names

def best_face(det, img):
    """The largest face YuNet finds, trying harder on small or faint scans before giving up."""
    h, w = img.shape[:2]
    tries = [img]
    for k in (2, 3):                                   # these scans are small; YuNet wants pixels
        if max(h, w) * k <= 2200: tries.append(cv2.resize(img, (w * k, h * k), interpolation=cv2.INTER_CUBIC))
    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)         # faded and low-contrast photographs
    lab[:, :, 0] = cv2.createCLAHE(3.0, (8, 8)).apply(lab[:, :, 0])
    eq = cv2.cvtColor(lab, cv2.COLOR_LAB2BGR)
    tries.append(eq)
    if max(h, w) * 2 <= 2200: tries.append(cv2.resize(eq, (w * 2, h * 2), interpolation=cv2.INTER_CUBIC))

    for score in (0.6, 0.35, 0.2):
        for t in tries:
            th, tw = t.shape[:2]
            det.setInputSize((tw, th))
            det.setScoreThreshold(score)
            ok, faces = det.detect(t)
            if faces is None or not len(faces): continue
            k = w / tw
            # A plausibility floor. On a noisy halftone YuNet will happily report a "face" a dozen pixels
            # across, and a square cut around that is a smear of grain. These are studio portraits: the
            # head fills a good part of the frame or the detection is wrong (2026-12-22).
            big = [r for r in faces if float(r[3]) * k >= 0.12 * h]
            if not big: continue
            f = max(big, key=lambda r: r[2] * r[3])
            return [float(v) * k for v in f[:4]], score
    return None, None

def pad(img, pt, pb, pl, pr):
    """Extend the picture past its edges so the face can stay centred.

    One flat colour for all four sides left visible grey bands (James saw them at once), because the top of
    a portrait is rarely the colour of its bottom. Each edge is carried outward on its own instead and the
    new area blurred, which on a studio vignette reads as more of the same background.
    """
    out = cv2.copyMakeBorder(img, pt, pb, pl, pr, cv2.BORDER_REPLICATE)
    soft = cv2.GaussianBlur(out, (0, 0), max(4.0, min(out.shape[:2]) * 0.03))
    keep = np.zeros(out.shape[:2], np.uint8)
    keep[pt:pt + img.shape[0], pl:pl + img.shape[1]] = 255
    feather = cv2.GaussianBlur(keep, (0, 0), 3.0).astype(np.float32)[:, :, None] / 255.0
    return (out * feather + soft * (1 - feather)).astype(np.uint8)

def cut(img, face):
    """A square with the face in the middle of it, always.

    The first version slid the square back inside the picture whenever it ran past an edge, and that is
    exactly what put Susan Sweet, Sudie Clay, Nancy Black and Susan Wells off to one side (James, 2026-12-22):
    their faces sit near a margin, so the square had nowhere to go and the face drifted with it. Padding the
    picture out in the border's own colour costs nothing on these vignettes and keeps the face centred, which
    is the whole point of the exercise.
    """
    h, w = img.shape[:2]
    fx, fy, fw, fh = face
    cx, cy = fx + fw / 2, fy + fh / 2
    side = max(fh / HEAD_SHARE, fw / HEAD_SHARE * 0.86)
    side = max(side, min(w, h) * 0.5)      # don't blow a low-resolution scan up more than it can take
    side = min(side, max(w, h) * 1.25)     # nor frame someone from across the room
    x, y = cx - side / 2, cy - side * EYE_LINE
    x0, y0, s = int(round(x)), int(round(y)), int(round(side))

    pl, pt = max(0, -x0), max(0, -y0)
    pr, pb = max(0, x0 + s - w), max(0, y0 + s - h)
    if pl or pt or pr or pb:
        img = pad(img, pt, pb, pl, pr)
        x0 += pl; y0 += pt
    return img[y0:y0 + s, x0:x0 + s], s

# Thumbnails pinned by hand, as fractions [x0, y0, x1, y1] of the published picture in photos/.
#
# A face detector finds A face, not THE face, and on a picture with several people in it the two
# are not the same. Henry Filmer's picture is a line engraving of the Filmer family monument at
# East Sutton, eighteen children in rows with a number and a name written over each head; his is
# the profile under "8 Henry". The detector passed straight over him -- profiles score far below
# front-on faces -- and locked onto the small frontal face of the sibling below and to the right,
# so the site has been showing one of his brothers or sisters as Henry (James spotted it,
# 2026-12-23). No amount of tuning fixes that: the picture has a dozen valid faces and only one
# right answer, which has to be said out loud.
#
# The box is the finished square, not a face box: it is used as given (squared off on the longer
# side), so what is written here is what appears.
HAND = {
    "@I242216133694@": [0.22, 0.12, 0.90, 0.68],   # Henry Filmer, the profile labelled "8 Henry"
    # The Sandlins are one photograph of a couple, and a photocopy of one at that: the detector
    # finds nothing in that much grain, so both are placed by hand. Jonathan is the left figure
    # of the pair and Eunice the right (2026-12-23).
    "@I242611468659@": [0.02, 0.04, 0.98, 0.76],   # Jonathan Wesley Sandlin
    "@I242611468675@": [0.12, 0.05, 0.94, 0.63],   # Eunice "Sinia" Missinah West
}

def hand_square(img, box):
    h, w = img.shape[:2]
    x0, y0, x1, y1 = box[0] * w, box[1] * h, box[2] * w, box[3] * h
    side = max(x1 - x0, y1 - y0)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    x, y = int(round(cx - side / 2)), int(round(cy - side / 2))
    s = int(round(side))
    pl, pt = max(0, -x), max(0, -y)
    pr, pb = max(0, x + s - w), max(0, y + s - h)
    if pl or pt or pr or pb:
        img = pad(img, pt, pb, pl, pr); x += pl; y += pt
    return img[y:y + s, x:x + s], s

def main():
    if not os.path.exists(MODEL): sys.exit("the face model is missing: " + MODEL)
    report = "--report" in sys.argv
    det = cv2.FaceDetectorYN.create(MODEL, "", (320, 320), 0.6, 0.3, 5000)
    ph, names = portraits()
    if not report: os.makedirs(OUT, exist_ok=True)

    found, missed, tight = [], [], []
    for pid, rel in sorted(ph.items(), key=lambda kv: names.get(kv[0], "zz")):
        img = cv2.imread(os.path.join(ROOT, rel.replace("/", os.sep)))
        if img is None: missed.append((pid, rel, "unreadable")); continue
        if pid in HAND:
            sq, side = hand_square(img, HAND[pid]); score = 1.0
        else:
            face, score = best_face(det, img)
            if face is None: missed.append((pid, rel, "no face found")); continue
            sq, side = cut(img, face)
        if side < 150: tight.append((names.get(pid, pid), f"{side}px square"))
        if not report:
            cv2.imwrite(os.path.join(OUT, os.path.basename(rel)),
                        cv2.resize(sq, (SIDE, SIDE), interpolation=cv2.INTER_AREA),
                        [cv2.IMWRITE_JPEG_QUALITY, 86])
        found.append((pid, names.get(pid, pid), round(score, 2), side))

    print(f"faces found in {len(found)} of {len(ph)} portraits")
    if tight:
        print(f"\n{len(tight)} are cut from very few pixels and will look soft:")
        for nm, s in tight: print(f"   {nm}: {s}")
    if missed:
        print(f"\n{len(missed)} with no face found -- these keep their uncropped picture:")
        for pid, rel, why in missed: print(f"   {names.get(pid, pid)}: {why} ({rel})")

    if not report:
        d = json.load(io.open(os.path.join(ROOT, "photo_crops.json"), encoding="utf-8"))
        d["thumbs"] = sorted(pid for pid, _, _, _ in found)
        d["no_face"] = {pid: f"{names.get(pid, pid)}: {why}" for pid, _, why in missed}
        io.open(os.path.join(ROOT, "photo_crops.json"), "w", encoding="utf-8").write(
            json.dumps(d, indent=1, sort_keys=True))
        print(f"\nwrote {len(found)} thumbnails to photos/thumbs/ and recorded them in photo_crops.json")

main()
