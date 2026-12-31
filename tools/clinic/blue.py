"""Dheer Fertility, second look: one blue lime-washed wall in morning sun. A swing for two, a hundred flowers, and the lab in the same light.
1 unit = 1 m for the swing and the flowers, 1 cm in the lab. entries {kind:swing|flowers|tube|dish|warm|cold|bed, on?, wrong?, cam:d|p, w,h,spp,out}"""
src = open(D + "/clinic.py", encoding="utf8").read(); src = src[:src.rindex("run(lambda")]
for a, b in (("(.10, .34, .26)", "(.90, .43, .03)"), ("(.10, .36, .27)", "(.90, .43, .03)"), ("(.12, .40, .30)", "(.90, .43, .03)"), ("(.70, .20, .08)", "(.10, .16, .36)"), ("(.70, .80, .73)", "(.62, .74, .83)"), ("14.6 if not v else 15.3), 20 if not v", "15.9 if not v else 15.6), 21 if not v")): assert a in src, a; src = src.replace(a, b)
exec(compile(src, "clinic", "exec"))
def lime(name="lime", a=(.255, .475, .640), b=(.42, .62, .745), s=1., bump=.35):
    """Lime wash: brushed on by hand, so the colour is never quite even."""
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; p = n["Principled BSDF"].inputs; g = n.new("ShaderNodeNewGeometry")
    def nz(sc_, det, dis=0., st=None):
        v = g.outputs["Position"]
        if st: q = n.new("ShaderNodeMapping"); q.inputs["Scale"].default_value = st; l.new(v, q.inputs[0]); v = q.outputs[0]
        t = n.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = sc_ * s; t.inputs["Detail"].default_value = det; t.inputs["Distortion"].default_value = dis; l.new(v, t.inputs[0]); return t.outputs[0]
    def mth(op, x, y): q = n.new("ShaderNodeMath"); q.operation = op; [l.new(w, q.inputs[i]) if hasattr(w, "node") else setattr(q.inputs[i], "default_value", w) for i, w in enumerate((x, y))]; return q.outputs[0]
    f = mth("ADD", mth("MULTIPLY", nz(1.7, 9, .8), .62), mth("MULTIPLY", nz(7., 8, .3, (1, 1, .35)), .38)); r = n.new("ShaderNodeMapRange"); r.inputs[1].default_value = .36; r.inputs[2].default_value = .64; l.new(f, r.inputs[0]); mx = n.new("ShaderNodeMix"); mx.data_type = "RGBA"; l.new(r.outputs[0], mx.inputs[0]); mx.inputs[6].default_value = (*a, 1); mx.inputs[7].default_value = (*b, 1); l.new(mx.outputs[2], p["Base Color"]); p["Roughness"].default_value = .95; p["Specular IOR Level"].default_value = .15
    b_ = n.new("ShaderNodeBump"); b_.inputs["Strength"].default_value = bump; b_.inputs["Distance"].default_value = .006 / s; l.new(mth("ADD", nz(9., 8), mth("MULTIPLY", nz(60., 4), .25)), b_.inputs["Height"]); l.new(b_.outputs[0], p["Normal"]); return m
def sunlit(leaves=True, warm=1.):
    """Low sun from the left, through a tree nobody sees."""
    hdri("none", .42, 0, (.80, .91, 1.0)); su = bpy.data.lights.new("sun", "SUN"); su.energy = 4.6; su.angle = rad(.9); su.color = (1, .86, .66); o = bpy.data.objects.new("sun", su); o.rotation_euler = Vector((.86, .74, -.60)).to_track_quat("-Z", "Y").to_euler(); col.objects.link(o)
    if not leaves: return
    lv, r = [], random.Random(9); d = -Vector((.86, .74, -.60)).normalized()
    for k in range(9):
        c = Vector((-1.9 + .62 * (k % 5) + r.uniform(-.2, .2), 0, 1.15 + .42 * (k // 5) + r.uniform(-.25, .25))) + d * r.uniform(3.6, 5.4); dr = Vector((r.uniform(.4, 1), r.uniform(-.2, .2), r.uniform(-.75, -.2))).normalized(); L = r.uniform(.6, 1.1)
        for t in range(16):
            p = c + dr * (L * t / 16) + Vector((0, 0, -.10 * (t / 16) ** 2))
            for s_ in (-1, 1): u = (dr * .5 + Vector((r.uniform(-.3, .3), .2 * s_, s_ * .8))).normalized() * r.uniform(.10, .17); w = u.cross(d).normalized() * r.uniform(.022, .034); i = len(lv); lv += [p, p + u * .45 + w, p + u, p + u * .45 - w]
    q = add("shade", lv, [(i, i + 1, i + 2, i + 3) for i in range(0, len(lv), 4)], mat("leafout", (.10, .24, .06), .6, trans=.4)); hidecam(q)
def pillow(w, h, t, m, seed=0):
    """A stuffed cushion: full in the middle, pinched at the corners, with a piped seam."""
    n = 46; v, f = [], []; r = random.Random(seed)
    for s in (1, -1):
        for j in range(n + 1):
            for i in range(n + 1):
                a, b = i / n * 2 - 1, j / n * 2 - 1; e = max(0, (1 - abs(a) ** 2.6) * (1 - abs(b) ** 2.6)); pin = 1 - .10 * (abs(b) ** 2) * (1 - abs(a)) * 0 ; x = a * w / 2 * (1 - .07 * (1 - abs(b)) * 0 - .06 * (1 - abs(a)) * 0 + .0) * (1 - .085 * (1 - b * b) * abs(a) ** 6); y = b * h / 2 * (1 - .085 * (1 - a * a) * abs(b) ** 6); z = s * t / 2 * e ** .46 + .010 * noise.noise((a * 2.2 + seed, b * 2.2, s)) * e + .004 * noise.noise((a * 7 + seed, b * 7, s)) * e; v.append((x, y, z))
    N = (n + 1) ** 2
    for k, s in enumerate((1, -1)):
        for j in range(n):
            for i in range(n): q = [k * N + j * (n + 1) + i, k * N + j * (n + 1) + i + 1, k * N + (j + 1) * (n + 1) + i + 1, k * N + (j + 1) * (n + 1) + i]; f.append(q if s > 0 else q[::-1])
    return add("pillow", v, f, m, True, 3.)
def cloth_(name, c, c2=None, scale=260., sheen=.35):
    m = mat(name, c, .92, bump=.55, bs=scale, sheen=sheen); return m
def chai(x, y, z, steam=False):
    """A small ribbed tea glass, three quarters full."""
    g = glassy("glass", (1, 1, 1), 0., 1.45); k = 60; R0 = [(.0, .0), (.021, .0), (.0225, .003), (.0235, .020), (.027, .055), (.0305, .092), (.0290, .092), (.0255, .055), (.0215, .020), (.0190, .008), (.0, .008)]; v, f = [], []
    for r_, h in R0:
        for i in range(k): a = 2 * pi * i / k; rr = r_ * (1 + (.035 * abs(math.cos(a * 5)) if .01 < h < .06 and r_ > .021 else 0)); v.append((rr * math.cos(a), rr * math.sin(a), h))
    f = [(j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i) for j in range(len(R0) - 1) for i in range(k)]; o = add("glass", v, f, g, True, .8); o.location = (x, y, z)
    turn([(.0, .0085), (.0188, .0085), (.0212, .020), (.0252, .055), (.0268, .072), (.0, .072)], sss(mat("tea", (.44, .205, .085), .12, coat=.4), (1, .5, .25), .01, .6), (x, y, z), 48)
def swing(q):
    reset(); v = q["cam"] == "p"; add("wall", [(-9, 0, -1), (9, 0, -1), (9, 0, 9), (-9, 0, 9)], [(0, 1, 2, 3)], lime()); sunlit()
    add("floor", [(-9, -9, 0), (9, -9, 0), (9, 0, 0), (-9, 0, 0)], [(0, 1, 2, 3)], lime("floorl", (.50, .47, .42), (.66, .63, .57), 1.2, .5)); box(-9, 9, -.02, 0, 0, .13, lime("skirt", (.16, .33, .48), (.22, .41, .56), 1.), .004)
    wood = mat("teak", (.40, .205, .095), .38, tex="oak_veneer_02", ts=.9, tint=.9, coat=.12, bump=.1); br = mat("brass", (.78, .53, .20), .24, 1., bump=.03, bs=90); W, Dp, z = .92, .27, .46; y = -.66
    for i in range(3): box(-W, W, y - Dp + i * .182, y - Dp + i * .182 + .174, z - .035, z, wood, .006)
    for s in (-1, 1): box(s * .64 - .035, s * .64 + .035, y - Dp, y + Dp, z - .085, z - .036, wood, .006)
    box(-W, W, y - Dp - .012, y - Dp + .012, z - .062, z + .006, wood, .006)
    # a low carved back, three rails with small turned posts
    box(-W, W, y + Dp - .03, y + Dp + .012, z + .30, z + .35, wood, .012); box(-W, W, y + Dp - .024, y + Dp + .006, z + .06, z + .09, wood, .006)
    for i in range(15): x = -W + .07 + i * (2 * W - .14) / 14; turn([(.0, .0), (.010, .0), (.013, .03), (.0085, .05), (.0145, .10), (.0085, .15), (.013, .18), (.010, .21), (.0, .21)], wood, (x, y + Dp - .009, z + .09), 20)
    for s in (-1, 1):
        for yy in (y - Dp + .03, y + Dp - .03):   # links, each turned a quarter from the last, up out of sight
            n = 104
            for i in range(n):
                L = .046; a = [((L * .32) * math.cos(t) * 1., 0, (L * .5 + .004) * math.sin(t)) for t in [2 * pi * k / 18 for k in range(19)]]; pts = [Vector(p) for p in a]; top = Vector((s * W * .955, yy, z + i * L * .86)); lean = Vector((0, (y - yy) * .10 * i / n, 0)); o = tube([top + lean + (Vector((p.x, 0, p.z)) if i % 2 else Vector((0, p.x, p.z))) for p in pts], .0034, br, 8)
        turn([(.0, .0), (.030, .0), (.032, .006), (.018, .012), (.016, .026), (.0, .026)], br, (s * W * .955, y - Dp + .03, z), 28)
    yel, whi = cloth_("marigoldc", (.86, .40, .025)), cloth_("whitec", (.86, .85, .80)); ind = cloth_("indigo", (.045, .105, .235))
    P = pillow(.62, .50, .13, whi, 1); P.matrix_world = Matrix.Translation((-.435, y - .015, z + .062)); P = pillow(.62, .50, .13, whi, 2); P.matrix_world = Matrix.Translation((.435, y - .015, z + .062))
    P = pillow(.42, .42, .17, yel, 3); P.matrix_world = Matrix.Translation((-.50, y + .165, z + .285)) @ Matrix.Rotation(rad(74), 4, "X") @ Matrix.Rotation(rad(7), 4, "Z"); P = pillow(.42, .42, .17, ind, 4); P.matrix_world = Matrix.Translation((.47, y + .165, z + .285)) @ Matrix.Rotation(rad(74), 4, "X") @ Matrix.Rotation(rad(-6), 4, "Z")
    # her shawl over the back, his file on the seat, two glasses of tea between them
    sh = cloth_("shawl", (.84, .80, .72), scale=420.); sp = []; nu, nv = 80, 70
    for j in range(nv + 1):
        for i in range(nu + 1):
            u, t = i / nu, j / nv; x = -.13 + .34 * u + .02 * math.sin(t * 5 + 1); fo = .016 * math.sin(u * 31 + 2.5 * noise.noise((u * 3, t * 2, 1.))) + .008 * math.sin(u * 63 + t * 3); s_ = t * .80 - .27   # along the cloth: front, over the rail, back
            if s_ < -.035: yy, zz = y + Dp - .045 - fo - .012 * (1 - t), z + .355 + s_ + .035
            elif s_ > .035: yy, zz = y + Dp + .028 + fo, z + .355 - (s_ - .035)
            else: a = (s_ + .035) / .07 * pi; yy, zz = y + Dp - .009 - .036 * math.cos(a), z + .355 + .012 * math.sin(a)
            sp.append((x + .012 * noise.noise((u * 2, t * 3, 7.)), yy, max(zz, z + .13) if s_ < 0 else zz))
    w = nu + 1; o = add("shawl", sp, [(j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i) for j in range(nv) for i in range(nu)], sh, True, 3.); s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = .003
    tr = box(-.095, .095, y - .20, y + .06, z + .004, z + .014, br, .004); chai(-.045, y - .10, z + .0142); chai(.042, y - .045, z + .0142)
    fl = mat("file", (.62, .47, .30), .75, bump=.2, bs=120); o = box(-.155, .155, -.11, .11, 0, .016, fl, .002); o.matrix_world = Matrix.Translation((.50, y - .16, z + .124)) @ Matrix.Rotation(rad(-9), 4, "Z") @ Matrix.Rotation(rad(3), 4, "X"); o = box(-.150, .150, -.106, .104, .016, .021, mat("paper", (.88, .88, .85), .8), 0); o.matrix_world = Matrix.Translation((.505, y - .158, z + .124)) @ Matrix.Rotation(rad(-7), 4, "Z") @ Matrix.Rotation(rad(3), 4, "X")
    # two pairs of sandals left on the floor
    sl, sr = mat("sole", (.30, .17, .09), .6), mat("strap", (.16, .075, .04), .5)
    for px, sc_, rz in ((-.42, .92, 6), (.44, 1.1, -5)):
        for s in (-1, 1):
            k = 40; prof = [((.043 + .008 * math.sin(a) ) * sc_ * math.cos(a), .125 * sc_ * math.sin(a)) for a in [2 * pi * i / k for i in range(k)]]; o = wallcurve([(a, b) for a, b in prof], [], sl, .018, .004, "sole"); o.location = (px + s * .062 * sc_, y - .52, .010); o.rotation_euler = (0, 0, rad(rz + s * 4)); st = tube([Vector((math.cos(a) * .046 * sc_, .025 * sc_, .010 + .042 * math.sin(a))) for a in [pi * i / 14 for i in range(15)]], .0085, sr, 10); st.location = o.location; st.rotation_euler = o.rotation_euler; st.scale = (1, 1, 1)
    if v: camera((.0, -7.2, 1.10), (.0, 0, 1.72), 33.5, True)
    else: camera((0, -6.6, 1.24), (0, 0, 1.28), 27.5, False)
    shoot(q)
def marigold(seed, col_):
    """One flower head, facing us: ruffled petals in rings, tight in the middle."""
    r = random.Random(seed); v, f = [], []; R_ = .0405
    for ring in range(9):
        t = ring / 8; n = int(9 + 17 * t); el = rad(86 - 92 * t)
        for i in range(n):
            a = 2 * pi * (i + .5 * (ring % 2)) / n + r.uniform(-.1, .1); L = R_ * (.40 + .52 * t) * r.uniform(.88, 1.08); w = R_ * (.17 + .17 * t) * r.uniform(.85, 1.15); base = R_ * .30; e = el + r.uniform(-.13, .13); d = Vector((math.cos(a) * math.cos(e), -math.sin(e), math.sin(a) * math.cos(e))); s = Vector((-math.sin(a), 0, math.cos(a))); up = d.cross(s).normalized(); c = d * base * .4; b0 = len(v); k = 5
            for j in range(4):
                q = j / 3
                for i2 in range(k + 1): x = i2 / k * 2 - 1; wd = w * (.35 + .75 * q ** .7) * (1 - .15 * q); ruf = .0022 * math.sin(x * 7 + seed + i) * q * q; v.append(c + d * (L * (q - .10 * x * x * (q > .9))) + s * (x * wd) + up * (.004 * q * q * (1 + t) + .10 * wd * x * x + ruf))
            f += [(b0 + j * (k + 1) + i2, b0 + j * (k + 1) + i2 + 1, b0 + (j + 1) * (k + 1) + i2 + 1, b0 + (j + 1) * (k + 1) + i2) for j in range(3) for i2 in range(k)]
    return add("marigold", v, f, col_, True, 3., False)
def jasmine(seed, m):
    """A knot of closed jasmine buds, tied together."""
    r = random.Random(seed); P = []; n = 17
    for i in range(n):
        ph = math.acos(1 - 1.25 * (i + .5) / n); th = i * 2.39996 + seed; d = Vector((math.sin(ph) * math.cos(th), -math.cos(ph), math.sin(ph) * math.sin(th))).normalized(); L = r.uniform(.023, .028); s0 = d * .007; prof = [(0, .0016), (.18, .0030), (.42, .0062), (.66, .0076), (.84, .0060), (.96, .0026), (1., .0004)]; a = d.orthogonal().normalized(); b = d.cross(a); vv, ff, k = [], [], 12
        for t, rr in prof: vv += [s0 + d * (L * t) + (a * math.cos(2 * pi * j / k) + b * math.sin(2 * pi * j / k)) * rr * (1 + .05 * math.sin(3 * 2 * pi * j / k + t * 4)) for j in range(k)]
        ff = [(q * k + j, q * k + (j + 1) % k, (q + 1) * k + (j + 1) % k, (q + 1) * k + j) for q in range(len(prof) - 1) for j in range(k)]; P.append((vv, ff))
    return merge("jasmine", P, m, link=False)
def flowers(q):
    reset(); v = q["cam"] == "p"; nx, nz = (10, 10) if v else (20, 5); gx, gz = (.094, .080) if v else (.096, .080); on = q["on"]; add("wall", [(-4, 0, -4), (4, 0, -4), (4, 0, 4), (-4, 0, 4)], [(0, 1, 2, 3)], lime(s=2.2)); sunlit(False); area((-1.2, -3.4, 1.2), (0, 0, 0), 46, (1, .93, .84), 1.2, 1.2, 0)
    pet = []
    for i, c in enumerate(((1., .40, .010), (1., .52, .02), (1., .31, .008))): m = mat(f"pet{i}", c, .62, sheen=.2); sss(m, (1, .35, .05), .004, .5); pet.append(m)
    jm = sss(mat("bud", (.88, .89, .80), .45), (.9, 1, .6), .004, .7); F = [marigold(i, pet[i % 3]) for i in range(9)] if on else [jasmine(i, jm) for i in range(7)]; th = mat("thread", (.78, .74, .64), .9); lf = mat("mango", (.055, .17, .035), .38, coat=.15)
    r = random.Random(5); y = -.075; z0 = .5 * (nz - 1) * gz; wood = mat("teak", (.40, .205, .095), .38, tex="oak_veneer_02", ts=.9, tint=.9, coat=.12); ww = nx * gx / 2 + .03; tube([(-ww, y, z0 + .105), (ww, y, z0 + .105)], .0105, wood, 28)
    for s in (-1, 1): turn([(.0, .0), (.015, .0), (.019, .006), (.015, .016), (.0, .018)], mat("brass", (.78, .53, .20), .24, 1.), (s * ww, y, z0 + .105 - .009), 28); tube([(s * (ww - .07), y, z0 + .105), (s * (ww - .07), 0, z0 + .115)], .006, M["brass"], 14)
    for i in range(nx):
        x = (i - (nx - 1) / 2) * gx; tube([(x, y - .011, z0 + .115), (x, y - .011, z0 + .06), (x, y, -z0 - .05)], .0011, th, 6)
        for j in range(nz):
            a, sz, k = r.uniform(0, 6.28), r.uniform(.95, 1.06), r.randrange(9); jx, jy, tx, tz = r.uniform(-.003, .003), r.uniform(-.004, .004), r.uniform(-.22, .22), r.uniform(-.25, .25); o = inst(F[k % len(F)], (x + jx, y + jy, z0 - j * gz)); o.scale = (sz,) * 3; o.rotation_euler = (Matrix.Rotation(tz, 4, "Z") @ Matrix.Rotation(tx, 4, "X") @ Matrix.Rotation(a, 4, "Y")).to_euler()
        for s in (-1, 1):   # each string ends in two mango leaves
            L, n = .062, 8; vv = []; an = rad(-90 + s * r.uniform(9, 20)); d = Vector((math.cos(an), 0, math.sin(an))); sd = Vector((-d.z, 0, d.x)); c = Vector((x, y, -z0 - .044))
            for t in range(n + 1): u = t / n; w = .0105 * math.sin(pi * u ** .8) ** .8; vv += [c + d * (L * u) - sd * w + Vector((0, -.004 * u, 0)), c + d * (L * u) + Vector((0, -.004 * u + .003 * math.sin(pi * u), 0)), c + d * (L * u) + sd * w + Vector((0, -.004 * u, 0))]
            add("leaf", vv, [(3 * t + e, 3 * t + e + 1, 3 * t + e + 4, 3 * t + e + 3) for t in range(n) for e in (0, 1)], lf, True, 3.)
    k = (nx * gx + .16) if v else (nx * gx + .42); h = k * q["h"] / q["w"]; dz = (-.02 if not v else -.05) ; d = 4.; camera((0, -d, dz), (0, 0, dz), 2 * math.degrees(math.atan(k / 2 / d)), False); shoot(q)
# ---------- the lab, in the same morning
def lab(light=1.):
    st = mat("steel", (.66, .67, .68), .24, 1., bump=.02, bs=2); add("bench", [(-90, -40, 0), (90, -40, 0), (90, 40, 0), (-90, 40, 0)], [(0, 1, 2, 3)], mat("bench", (.80, .82, .83), .22, coat=.6)); add("bluewall", [(-160, 40, -60), (160, 40, -60), (160, 40, 120), (-160, 40, 120)], [(0, 1, 2, 3)], lime("limelab", (.30, .52, .68), (.44, .64, .76), .03, 0.)); hdri("none", .55, 0, (.86, .94, 1)); area((-34, -26, 40), (0, 0, 3), 26000 * light, (1, .88, .70), 7, 7, 0); area((34, -10, 24), (0, 0, 4), 3400 * light, (.84, .93, 1), 18, 24, 0); area((0, 30, 34), (0, 6, 3), 5200 * light, (1, .97, .92), 60, 8, 0); return st
def lens(q, loc, aim, k, focus, f=.9):
    v = q["cam"] == "p"; d = (Vector(aim) - Vector(loc)).length; c = camera(loc, aim, 2 * math.degrees(math.atan(k / 2 / d)), False); c.data.dof.use_dof = True; c.data.dof.focus_distance = (Vector(focus) - Vector(loc)).length; c.data.dof.aperture_fstop = .24; return c
def lab_(f): return lambda q: (q.setdefault("bounces", 18), f(q))
run(lambda q: {"swing": swing, "flowers": flowers, "tube": lab_(tube_), "dish": lab_(dish), "warm": lab_(warm), "cold": lab_(cold), "bed": lab_(bed)}[q["kind"]](q))
