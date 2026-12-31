"""Dheer Fertility: the room, the hundred lights and the lab. 1 unit = 1 m in the room, 1 cm in the lab. entries {kind:room|wall|tube|dish|warm|cold|bed, light?, on?, wrong?, cam:d|p, w,h,spp,out}"""
exec(compile(open(D + "/base.py", encoding="utf8").read(), "base", "exec"))
def sheet(p00, p10, p01, p11, m, folds=9, deep=.05, drop=0, nu=90, nv=26, gather=0, seed=0, name="cloth"):
    """Hanging or slung cloth between four corners. u runs along the top."""
    a, b, c, d = (Vector(x) for x in (p00, p10, p01, p11)); N = (b - a).cross(c - a).normalized(); v = []
    for j in range(nv + 1):
        t = j / nv
        for i in range(nu + 1):
            u = i / nu; g = gather * math.sin(pi * t) * (.5 - u) if gather else 0; q = a.lerp(b, u + g).lerp(c.lerp(d, u + g), t); w = math.sin(u * folds * 2 * pi + seed + .9 * noise.noise((u * 3, t * 2, seed))) * deep * (.35 + .65 * t) + .5 * deep * noise.noise((u * 7, t * 5, seed + 3.))
            q = q + N * w; q.z -= drop * 4 * u * (1 - u) * (1 if not gather else t); v.append(q)
    w = nu + 1; return add(name, v, [(j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i) for j in range(nv) for i in range(nu)], m, True, 3.)


def glassy(name, c=(1, 1, 1), rough=0., ior=1.45, thin=False):
    if name in M: return M[name]
    m = mat(name, c, rough); b = m.node_tree.nodes["Principled BSDF"].inputs; b["Transmission Weight"].default_value = 1; b["IOR"].default_value = ior
    n, l = m.node_tree.nodes, m.node_tree.links; lp = n.new("ShaderNodeLightPath"); t = n.new("ShaderNodeBsdfTransparent"); t.inputs[0].default_value = (*[.90 * x for x in c], 1); mx = n.new("ShaderNodeMath"); mx.operation = "MAXIMUM"; l.new(lp.outputs["Is Shadow Ray"], mx.inputs[0]); l.new(lp.outputs["Is Diffuse Ray"], mx.inputs[1]); s = n.new("ShaderNodeMixShader"); l.new(mx.outputs[0], s.inputs[0]); l.new(n["Principled BSDF"].outputs[0], s.inputs[1]); l.new(t.outputs[0], s.inputs[2]); l.new(s.outputs[0], n["Material Output"].inputs[0]); return m   # clear things let light through instead of throwing a black shade
def sss(m, r=(1, .5, .3), s=.05, w=1.): b = m.node_tree.nodes["Principled BSDF"].inputs; b["Subsurface Weight"].default_value = w; b["Subsurface Radius"].default_value = r; b["Subsurface Scale"].default_value = s; return m
# ---------- the consulting room, seen from the doctor's chair
def room(q):
    reset(); day = q["light"] == "morning"; v = q["cam"] == "p"
    wall = mat("wall", (.56, .69, .56), .92, bump=.10, bs=55); W, H, B, F = 3.6, 6.2 if v else 3.9, 4.6, -3.2
    oak = mat("oak", (1, .93, .80), .42, tex="herringbone_parquet", ts=.55, tint=1.7); add("floor", [(-W, F, 0), (W, F, 0), (W, B, 0), (-W, B, 0)], [(0, 1, 2, 3)], oak); wh = mat("white", (.80, .80, .76), .6); box(-W, W, F, B, H, H + .1, mat("ceil", (.82, .82, .79), .9), 0)
    box(-W, W, B, B + .15, 0, H, wall, 0); box(W, W + .15, F, B, 0, H, wall, 0); box(-W, W, F - .15, F, 0, H, wall, 0)
    y0, y1, z0, z1 = .55, 3.65, .42, 2.72   # a wide window on the left
    for a in ((F, y0, 0, H), (y1, B, 0, H), (y0, y1, 0, z0), (y0, y1, z1, H)): box(-W - .24, -W, a[0], a[1], a[2], a[3], wall, 0)
    fr = mat("frame", (.62, .50, .36), .45, tex="oak_wood_planks", ts=.6, tint=.8)
    for yy in (y0, (y0 + y1) / 2, y1): box(-W - .16, -W - .09, yy - .03, yy + .03, z0, z1, fr, .004)
    for zz in (z0, z1): box(-W - .16, -W - .09, y0, y1, zz - .03, zz + .03, fr, .004)
    box(-W - .24, -W + .10, y0 - .05, y1 + .05, z0 - .05, z0 - .01, fr, .008); box(-W, W, B - .018, B, 0, .11, wh, .004); box(W - .018, W, F, B, 0, .11, wh, .004)
    sh = mat("sheer", (.86, .86, .82), .9, trans=.72); sheet((-W + .07, y0 - .22, 2.95), (-W + .07, y0 + .52, 2.95), (-W + .08, y0 - .24, .03), (-W + .08, y0 + .42, .03), sh, 9, .035, 0, 160, 40, seed=2.); sheet((-W + .07, y1 - .40, 2.95), (-W + .07, y1 + .24, 2.95), (-W + .08, y1 - .30, .03), (-W + .08, y1 + .25, .03), sh, 8, .035, 0, 160, 40, seed=5.); tube([(-W + .07, y0 - .4, 2.97), (-W + .07, y1 + .4, 2.97)], .012, mat("rod", (.10, .09, .07), .4, .8))
    rug = mat("rug", (.74, .72, .62), .97, bump=1., bs=170, sheen=.4); turn([(0, .0), (1.72, .0), (1.74, .006), (1.735, .014), (0, .016)], rug, (.15, 2.15, .001), 96)
    ch = scan("modern_arm_chair_01", .84); tb = turn([(0, 0), (.21, 0), (.22, .008), (.21, .022), (.05, .03), (.028, .07), (.026, .36), (.05, .41), (.36, .418), (.375, .428), (.375, .436), (.36, .444), (0, .444)], mat("tabletop", (.52, .33, .19), .38, tex="oak_veneer_02", ts=1.1, tint=.8), (.18, 2.05, .013), 96)
    for m in (ch.data.materials if ch else []):   # the black seat becomes pale linen, the wood keeps its own colour
        n, l = m.node_tree.nodes, m.node_tree.links; b = n["Principled BSDF"].inputs["Base Color"]
        if not b.links: continue
        if "pillow" in m.name.lower():
            l.remove(b.links[0]); b.default_value = (.74, .67, .54, 1); continue
        src = b.links[0].from_socket; h = n.new("ShaderNodeSeparateColor"); h.mode = "HSV"; l.new(src, h.inputs[0]); a = n.new("ShaderNodeMapRange"); a.inputs["From Min"].default_value = .50; a.inputs["From Max"].default_value = .30; l.new(h.outputs[1], a.inputs[0]); g = n.new("ShaderNodeMix"); g.data_type = "RGBA"; l.new(a.outputs[0], g.inputs[0]); l.new(src, g.inputs[6]); g.inputs[7].default_value = (.74, .67, .54, 1); l.new(g.outputs[2], b)
    if ch: inst(ch, (-.62, 2.95, .015), rad(14)); inst(ch, (.98, 2.98, .015), rad(-13))
    gl = glassy("glass", ior=1.45); wt = glassy("water", ior=1.33)
    for x, y in ((.05, 1.98), (.33, 2.02)): turn([(.0, .0), (.030, .0), (.033, .004), (.036, .11), (.0345, .11), (.0315, .008), (.0, .007)], gl, (x, y, .457), 40); turn([(.0, .0082), (.0312, .0082), (.0335, .068), (.0, .068)], wt, (x, y, .457), 40)
    tl = mat("linenbox", (.30, .38, .30), .8, tex="rough_linen", ts=5., tint=.6); box(.16, .28, 2.13, 2.25, .457, .565, tl, .008); ts = mat("tissue", (.86, .86, .84), .9, trans=.4); sheet((.18, 2.19, .60), (.26, 2.19, .625), (.195, 2.185, .56), (.245, 2.195, .56), ts, 2, .012, 0, 30, 12, seed=1.)
    pl = scan("pachira_aquatica_01", None); p2 = scan("potted_plant_02", 1.5); p4 = scan("potted_plant_04", None)
    if p2: inst(p2, (2.75, 3.75, 0), .4, 1.05)
    cr = mat("cred", (.60, .56, .48), .4, tex="oak_veneer_02", ts=.7, tint=.9); box(-2.75, -1.45, B - .46, B - .04, .14, .74, cr, .006); [box(-2.75 + .65 * i + .006, -2.1 + .65 * i - .006, B - .475, B - .455, .16, .72, cr, .004) for i in (0, 1)]; [tube([(x, B - .4, 0), (x, B - .4, .15)], .012, mat("rod", (.10, .09, .07), .4, .8)) for x in (-2.65, -1.55)]
    bk = [(.20, .30, .25), (.68, .62, .48), (.42, .30, .20), (.75, .74, .68), (.26, .36, .42)]; x = -2.6
    for i in range(9): w = R.uniform(.022, .045); hh = R.uniform(.19, .26); box(x, x + w, B - .34, B - .15, .745, .745 + hh, mat(f"bk{i % 5}", bk[i % 5], .7), .002); x += w + .001
    va = scan("ceramic_vase_01", .24)
    if va: inst(va, (-1.68, B - .25, .745))
    # leaves outside, so the light on the wall is broken up like real morning light
    lf, lv = mat("leafout", (.10, .24, .06), .6, trans=.4), []
    for k in range(7):   # a few thin branches a couple of metres from the glass
        p = Vector((-6.3 - .5 * (k % 3), -1.6 + .5 * k, 2.9 + .25 * (k % 2))); d = Vector((.1, .85, -.22 - .05 * (k % 3))); pts = [p + d * (t * .16) + Vector((0, 0, .06 * math.sin(t * .9 + k))) for t in range(13)]; tube(pts, .008, mat("twig", (.10, .07, .04), .9))
        for t in range(2, 13):
            for s_ in (-1, 1):
                c, a = pts[t], R.uniform(-.6, .6); u = Vector((R.uniform(-.4, .4), .5 * s_, -.8)).normalized() * R.uniform(.14, .24); w = u.cross(Vector((1, R.uniform(-.5, .5), a))).normalized() * .055; i = len(lv); lv += [c, c + u * .5 + w, c + u, c + u * .5 - w]
    add("leaves", lv, [(i, i + 1, i + 2, i + 3) for i in range(0, len(lv), 4)], lf)
    g = mat("lawnout", (.18, .30, .10), .9); add("out", [(-60, -40, -.4), (-W - .3, -40, -.4), (-W - .3, 50, -.4), (-60, 50, -.4)], [(0, 1, 2, 3)], g)
    if day: hdri("qwantani_morning_puresky", .42, 70, (1.04, 1.0, .92), (-126, 10.5, 6.2, (1, .78, .50), .9)); area((-W - .05, 2.1, 1.6), (0, 2.3, 1.2), 62, (.94, .97, 1), 2.9, 2.2, 0)
    else: hdri("qwantani_morning_puresky", .085, 70, (.50, .72, 1.12)); area((-W - .05, 2.1, 1.6), (0, 2.3, 1.2), 40, (.55, .74, 1), 2.9, 2.2, 0); point((2.3, 4.0, 1.5), 16, (1, .62, .33), .12, 0)
    area((.4, -2.4, 2.6), (.1, 2.6, .6), 40 if day else 9, (1, .95, .87), 2.4, 1.2, 0)
    if v: camera((.18, -2.75, 1.42), (.18, 2.9, 1.62), 60, True)
    else: camera((.35, -2.3, 1.36), (.30, 3.0, 1.38), 62, False)
    shoot(q)
# ---------- a hundred small lights set in plaster
def wall(q):
    reset(); v = q["cam"] == "p"; nx, nz = (10, 10) if v else (20, 5); g = .1; pl = mat("wall", (.50, .62, .52), .92, bump=.22, bs=38); on = q["on"]; holes = []; ring = lambda x, z, r, k=40: [(x + r * math.cos(2 * pi * i / k), z + r * math.sin(2 * pi * i / k)) for i in range(k)]
    P = [((i - (nx - 1) / 2) * g, (j - (nz - 1) / 2) * g) for j in range(nz) for i in range(nx)]; o = wallcurve([(-3, -2), (3, -2), (3, 2), (-3, 2)], [ring(x, z, .030) for x, z in P], pl, .04, .003); upright(o, (0, 0, 0))
    ds = mat("disc", (.80, .80, .70), .35, coat=.4); em = mat("discon", (1, .86, .60), .35, emit=(1, .56, .20), power=1.25, coat=.3); prof = [(.0285, -.004), (.0285, .001), (.027, .005), (.022, .0095), (.013, .0125), (.005, .0135), (.0, .0136)]; a = turn(prof, ds, link=False); b = turn(prof, em, link=False)
    for x, z in P: s = inst(b if on else a, (x, -.0165, z)); s.rotation_euler = (rad(90), 0, 0)
    box(-3, 3, .03, .05, -2, 2, mat("back", (.2, .2, .18), .9), 0); hdri("none", .03, 0); area((-1.9, -1.4, 1.3), (0, 0, 0), 15, (.86, .96, 1), 1.0, .7, 0); area((1.6, -1.6, -.6), (0, 0, 0), 1.6, (1, .9, .8), .8, .8, 0)
    dz = -.13 if v else -.03; camera((0, -3, dz), (0, 0, dz), 2 * math.degrees(math.atan((1.22 if v else 2.24) / 2 / 3)), False); shoot(q)
# ---------- the lab, in centimetres. The label is blank here; the page prints the couple's mark on it.
def lab(light=1.):
    st = mat("steel", (.62, .64, .64), .26, 1., bump=.02, bs=2); add("bench", [(-90, -30, 0), (90, -30, 0), (90, 60, 0), (-90, 60, 0)], [(0, 1, 2, 3)], mat("bench", (.72, .76, .74), .28, coat=.5)); hdri("studio_small_09", .16, 40, (.80, 1, .90)); area((-26, -10, 34), (0, 0, 3), 9000 * light, (1, .97, .92), 26, 18, 0); area((34, 4, 16), (0, 0, 4), 2600 * light, (.80, .93, 1), 10, 22, 0); area((0, 46, 24), (0, 10, 4), 5200 * light, (.86, 1, .94), 50, 10, 0); return st
def label(w, h, curve=0, m=None, off=0):
    """A label with a flat address for every point, bent round a tube when curve is its radius."""
    n = 60; v, f, uv = [], [], []
    for j in range(2):
        for i in range(n + 1): u = i / n; x = (u - .5) * w; a = x / curve if curve else 0; v.append((curve * math.sin(a), -curve * math.cos(a), (j - .5) * h) if curve else (x, 0, (j - .5) * h))
    for i in range(n): f.append((i, i + 1, n + 2 + i, n + 1 + i)); uv.append([(i / n, 0), ((i + 1) / n, 0), ((i + 1) / n, 1), (i / n, 1)])
    o = add("label", v, f, m or mat("label", (.90, .90, .87), .55), bool(curve), 3.); L = o.data.uv_layers.new(name="uv"); [setattr(L.data[k * 4 + c], "uv", (uv[k][c][0] + off, uv[k][c][1])) for k in range(len(f)) for c in range(4)]; return o
def tubeof(r=.8, h=8., cap=(.10, .34, .26), fill=2.6):
    """A clear tube with a screw cap, standing at the origin."""
    g = glassy("plastic", (.97, 1, .99), .06, 1.3); O = [turn([(.0, .0), (r * .5, .05), (r * .86, .5), (r, 1.4), (r, h), (r - .09, h), (r - .09, 1.45), (r * .78, .58), (.0, .16)], g, k=64), turn([(.0, .2), (r * .74, .62), (r - .1, 1.45), (r - .1, fill), (.0, fill)], sss(glassy("media", (.98, .80, .66), 0, 1.33), w=0), k=64)]
    cm = mat("cap", cap, .42, coat=.2); k = 72; pr = [(r + .06, h - .75), (r + .15, h - .7), (r + .15, h + .45), (r + .05, h + .55), (0, h + .55)]; o = turn(pr, cm, k=k); [setattr(vv, "co", vv.co * Vector((1 + .02 * (i % 2), 1 + .02 * (i % 2), 1)).x if False else vv.co) for i, vv in enumerate(o.data.vertices)]; O.append(o); return O
def rack(y, n=5, skip=(), gap=3.2):
    m = mat("rack", (.80, .84, .82), .5, coat=.2); hw = gap * n / 2 + .4
    for z in (1.6, 4.4): wallo = wallcurve([(-hw, -1.7), (hw, -1.7), (hw, 1.7), (-hw, 1.7)], [[((i - (n - 1) / 2) * gap + .95 * math.cos(2 * pi * a / 40), .95 * math.sin(2 * pi * a / 40)) for a in range(40)] for i in range(n)], m, .24, .03, "rackp"); wallo.location = (0, y, z)
    for s in (-1, 1): box(s * hw - .15, s * hw + .15, y - 1.7, y + 1.7, 0, 4.6, m, .05)
def uvlook(q, objs):
    mt = bpy.data.materials.new("uvm"); mt.use_nodes = True; n, l = mt.node_tree.nodes, mt.node_tree.links; n.clear(); u = n.new("ShaderNodeUVMap"); u.uv_map = "uv"; e = n.new("ShaderNodeEmission"); c = n.new("ShaderNodeCombineXYZ"); s = n.new("ShaderNodeSeparateXYZ"); l.new(u.outputs[0], s.inputs[0]); l.new(s.outputs[0], c.inputs[0]); l.new(s.outputs[1], c.inputs[1]); c.inputs[2].default_value = 1; l.new(c.outputs[0], e.inputs[0]); k = n.new("ShaderNodeOutputMaterial"); l.new(e.outputs[0], k.inputs[0])
    for x in list(sc.objects):
        if x.type in ("MESH", "CURVE") and x not in objs: x.hide_render = True
    for o in objs: o.data.materials[0] = mt
    sc.world = None; e2 = dict(q, ev=1.); e2.update(out=q["out"] + "-uv", w=q["w"] // 2, h=q["h"] // 2, spp=32, linear=1); shoot(e2)
def lens(q, loc, aim, k, focus, f=.9):
    """k is how many centimetres the picture is wide at the subject."""
    v = q["cam"] == "p"; d = (Vector(aim) - Vector(loc)).length; c = camera(loc, aim, 2 * math.degrees(math.atan(k / 2 / d)), False); c.data.dof.use_dof = True; c.data.dof.focus_distance = (Vector(focus) - Vector(loc)).length; c.data.dof.aperture_fstop = f / 10; return c
def tube_(q):
    reset(); lab(); rack(4.2); caps = [(.10, .34, .26), (.62, .60, .54), (.62, .60, .54), (.62, .60, .54)]
    for i, x in enumerate((-6.4, -3.2, 3.2, 6.4)): [setattr(o, "location", (x, 4.2, .2)) for o in tubeof(cap=(.55, .56, .52))]; a = label(2.6, 3.0, .815); a.location = (x, 4.2, 5.6)
    M.pop("cap", 0); T = tubeof(cap=(.10, .36, .27)); L = label(2.9, 3.6, .815, mat("label2", (.92, .92, .89), .5)); [setattr(o, "location", o.location + Vector((0, 0, .0))) for o in T]; L.location = (0, 0, 4.1); base = turn([(.0, .0), (1.5, .0), (1.6, .12), (1.6, .7), (1.5, .85), (.9, .85), (.88, .3), (.0, .3)], mat("rack", (.80, .84, .82), .5, coat=.2), k=80); objs = [L]
    if q.get("wrong"):
        M.pop("cap", 0); wx = 3.3 if q["cam"] == "p" else 4.3; [setattr(o, "location", (wx, .6, 0)) for o in tubeof(cap=(.70, .20, .08))]; L2 = label(2.9, 3.6, .815, mat("label3", (.92, .92, .89), .5), 1); objs.append(L2); L2.location = (wx, .6, 4.1); turn([(.0, .0), (1.5, .0), (1.6, .12), (1.6, .7), (1.5, .85), (.9, .85), (.88, .3), (.0, .3)], M["rack"], (wx, .6, 0), k=80)
    v = q["cam"] == "p"; lens(q, (-.6 if not v else 1.3, -30, 8.4), (0 if not v else 1.5, 0, 4.4 if not v else 4.2), 14.5 if not v else 9.6, (0, -.8, 4)); shoot(q); uvlook(q, objs)
def dish(q):
    reset(); st = lab(.9); g = glassy("plastic", (.98, 1, 1), .02, 1.35); turn([(.0, .0), (3.0, .0), (3.05, .05), (3.05, 1.0), (2.93, 1.0), (2.93, .16), (.0, .14)], g, k=128); turn([(.0, .15), (2.92, .15), (2.92, .42), (.0, .42)], glassy("oil", (1., .95, .86), 0, 1.4), k=128); [turn([(.0, 0), (.36, 0), (.30, .10), (.16, .17), (.0, .19)], glassy("drop", (1., .72, .60), 0, 1.36), (x, y, .16), 40) for x, y in ((-.9, .5), (0, .5), (.9, .5), (-.45, -.35), (.45, -.35), (0, 1.35))]
    ld = turn([(.0, .0), (3.2, .0), (3.25, .04), (3.25, .78), (3.14, .78), (3.14, .12), (.0, .1)], g, k=128); ld.matrix_world = Matrix.Translation((7.0, 1.2, .1)); L = label(4.6, 3.0, 0, mat("label2", (.92, .92, .89), .5)); L.matrix_world = Matrix.Translation((7.0, 1.2, .24)) @ Matrix.Rotation(rad(-90), 4, "X"); L2 = label(4.2, .92, 3.06, M["label2"]); L2.location = (0, 0, .5); objs = [L, L2]
    pip = glassy("pip", (.98, 1, 1), .02, 1.4); o = turn([(.05, 0), (.07, 0), (.12, 4), (.32, 9), (.34, 16), (.28, 16), (.26, 9), (.06, 4)], pip, k=32); o.matrix_world = Matrix.Translation((-.2, .4, .5)) @ Matrix.Rotation(rad(38), 4, "Y") @ Matrix.Rotation(rad(-24), 4, "X")
    v = q["cam"] == "p"; lens(q, (2.6 if not v else 3.2, -20, 17), (3.2, .6, .4), 19 if not v else 14.6, (3.2, .4, .4)); shoot(q); uvlook(q, objs)
def warm(q):
    """The incubator: small numbered chambers, one for each couple."""
    reset(); lab(.7); wh = mat("body", (.80, .84, .82), .38, coat=.35); dk = mat("dark", (.02, .03, .03), .3); objs = []; g = 7.4
    box(-26, 26, 2, 24, 0, 21, wh, .8)
    for j in (0, 1):
        for i in range(5):
            x = (i - 2) * g + 0; z = 1.6 + j * 9.4; box(x - 3.3, x + 3.3, 1.55, 2.2, z, z + 8.2, mat("door", (.88, .91, .89), .3, coat=.5), .35); tube([(x - 1.4, .9, z + 1.2), (x + 1.4, .9, z + 1.2)], .22, mat("handle", (.55, .57, .56), .25, 1.), 20); [tube([(x + s * 1.3, 1.6, z + 1.2), (x + s * 1.3, .9, z + 1.2)], .14, M["handle"], 14) for s in (-1, 1)]; L = label(5.0, 3.0, 0, mat("label2", (.92, .92, .89), .5)); L.location = (x, 1.52, z + 5.6); objs += [L] if (i, j) == (2, 1) else []; led = turn([(.0, .0), (.16, .0), (.16, .1), (.0, .1)], mat("led" + ("on" if (i, j) == (2, 1) else ""), (.1, .5, .3), .3, emit=(.15, 1, .5) if (i, j) == (2, 1) else (.2, .5, .35), power=16 if (i, j) == (2, 1) else 1.2), (x + 2.6, 1.55, z + 7.3), 20); led.rotation_euler = (rad(90), 0, 0)
    box(-4.6, 4.6, 1.7, 2.1, 19.0, 20.6, dk, .1); tx = bpy.data.curves.new("t", "FONT"); tx.body = "37.0"; tx.size = 1.35; tx.align_x = "CENTER"; tx.align_y = "CENTER"; tx.materials.append(mat("num", (.3, 1, .7), .4, emit=(.35, 1, .72), power=5)); to = bpy.data.objects.new("t", tx); to.location = (0, 1.66, 19.8); to.rotation_euler = (rad(90), 0, 0); col.objects.link(to)
    v = q["cam"] == "p"; lens(q, (0, -40, 15), (0, 1.5, 14.6 if not v else 15.3), 20 if not v else 9.6, (0, 1.5, 14)); shoot(q); uvlook(q, objs)
def cold(q):
    """The freezer: a canister lifted out of liquid nitrogen, with a flag label on its own cane."""
    reset(); st = lab(1.1); dw = mat("dewar", (.58, .60, .60), .3, 1., bump=.02, bs=3); turn([(9.5, -14), (9.5, 0), (9.2, .7), (8.6, 1.0), (6.6, 1.0), (6.2, .6), (6.0, -14)], dw, (0, 4, 0), 128); turn([(0, -3.0), (6.05, -3.0)], mat("ln", (.55, .75, .85), .02, coat=1.), (0, 4, 0), 96)
    objs = []
    for i, (x, y, h) in enumerate(((0, 1.6, 7.4), (-3.2, 3.4, 4.0), (3.1, 3.6, 4.4), (-1.6, 6.2, 3.4), (1.9, 6.4, 3.8))):
        al = mat("cane", (.70, .72, .72), .3, 1.); tube([(x, y, -4), (x, y, h)], .16, al, 16); turn([(.62, h - 6.2), (.70, h - 6.2), (.70, h - 3.6), (.62, h - 3.6)], al, (x, y, 0), 40); [tube([(x + a, y - .1, h - 6), (x + a, y - .1, h - 2.0)], .10, mat("straw" + str(k), c, .4, trans=.2), 12) for k, (a, c) in enumerate(((-.28, (.85, .88, .86)), (.0, (.12, .40, .30)), (.28, (.85, .88, .86))))]
        L = label(4.4, 2.7, 0, mat("label2", (.92, .92, .89), .5)); L.matrix_world = Matrix.Translation((x + 2.32, y - .02, h - .8)) @ Matrix.Rotation(rad(-4 + 3 * i), 4, "Y"); objs += [L] if i == 0 else []
    fog = bpy.data.materials.new("fog"); fog.use_nodes = True; n, l = fog.node_tree.nodes, fog.node_tree.links; n.clear(); vo = n.new("ShaderNodeVolumePrincipled"); vo.inputs["Color"].default_value = (.94, .98, 1, 1); g_ = n.new("ShaderNodeNewGeometry"); nz = n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = .22; nz.inputs["Detail"].default_value = 6; nz.inputs["Distortion"].default_value = 1.6; l.new(g_.outputs["Position"], nz.inputs[0]); sp = n.new("ShaderNodeSeparateXYZ"); l.new(g_.outputs["Position"], sp.inputs[0]); hr = n.new("ShaderNodeMapRange"); hr.inputs["From Min"].default_value = 5.0; hr.inputs["From Max"].default_value = -1.0; l.new(sp.outputs[2], hr.inputs[0]); nr = n.new("ShaderNodeMapRange"); nr.inputs["From Min"].default_value = .47; nr.inputs["From Max"].default_value = .72; nr.inputs["To Max"].default_value = 1.1; l.new(nz.outputs[0], nr.inputs[0]); mu = n.new("ShaderNodeMath"); mu.operation = "MULTIPLY"; l.new(hr.outputs[0], mu.inputs[0]); l.new(nr.outputs[0], mu.inputs[1]); l.new(mu.outputs[0], vo.inputs["Density"]); k = n.new("ShaderNodeOutputMaterial"); l.new(vo.outputs[0], k.inputs["Volume"]); box(-15, 15, -6, 16, -4, 6, fog, 0, "fog")
    [bpy.data.objects.remove(o) for o in list(sc.objects) if o.name.startswith("bench")]; add("room", [(-90, 50, -40), (90, 50, -40), (90, 50, 60), (-90, 50, 60)], [(0, 1, 2, 3)], mat("far", (.42, .54, .50), .8))
    v = q["cam"] == "p"; lens(q, (1.6, -30, 13), (1.6, 2, 5.2 if not v else 6.3), 17 if not v else 11.6, (1.2, 1.6, 6)); shoot(q); uvlook(q, [o for o in objs])
def bed(q):
    """The last check: the band on the wrist and the label on the dish, side by side."""
    reset(); lab(.8); [bpy.data.objects.remove(o) for o in list(sc.objects) if o.name.startswith("bench")]; ln = mat("sheetm", (.70, .80, .73), .9, bump=.5, bs=26, sheen=.3); nu = 90; v_, f_ = [], []
    for j in range(nu + 1):
        for i in range(nu + 1): x, y = (i / nu - .5) * 80, -26 + j / nu * 70; v_.append((x, y, .25 + .7 * noise.noise((x * .07, y * .05, 1.)) + .35 * noise.noise((x * .2, y * .11 + x * .06, 4.))))
    add("linen", v_, [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nu) for i in range(nu)], ln, True, 3.)
    bd = mat("band", (.88, .92, .90), .4, coat=.3); r = 3.1; n = 90; pv, pf = [], []
    for i in range(n + 1): a = 2 * pi * i / n; rr = (r * 1.12, r * .82); [pv.append((rr[0] * math.cos(a), w, rr[1] * math.sin(a))) for w in (-1.15, 1.15)]
    pf = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)]; o = add("band", pv, pf, bd, True, 3.); s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = .05; o.matrix_world = Matrix.Translation((-5.0, 0, 3.1)) @ Matrix.Rotation(rad(72), 4, "Z") @ Matrix.Rotation(rad(6), 4, "Y"); L0 = label(5.0, 2.2, 3.3, mat("label2", (.92, .92, .89), .5)); L0.matrix_world = Matrix.Translation((-5.0, -.7, 3.0)) @ Matrix.Rotation(rad(0), 4, "Z"); L0.location = (-5.0, .35, 3.0); [bpy.data.objects.remove(x) for x in (o,)]
    k = 90; pv = []; 
    for i in range(k + 1): a = 2 * pi * i / k; [pv.append((3.24 * math.sin(a), -3.24 * math.cos(a) * .96, w)) for w in (-1.3, 1.3)]
    o = add("band", pv, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(k)], bd, True, 3.); s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = .05; o.location = (-5.0, .35, 3.0); [turn([(.0, 0), (.32, 0), (.34, .08), (.2, .16), (0, .18)], mat("snap", (.86, .90, .88), .3, coat=.4), (0, 0, 0), 24).__setattr__("matrix_world", Matrix.Translation((-5.0 + 3.26 * math.sin(a), .35 - 3.15 * math.cos(a), 3.0)) @ Matrix.Rotation(a, 4, "Z") @ Matrix.Rotation(rad(90), 4, "X")) for a in (1.02, -1.02)]; o.location.z = L0.location.z = 1.75
    g = glassy("plastic", (.98, 1, 1), .02, 1.35); T = tubeof(r=.8, h=7.4, cap=(.10, .36, .27)); L = label(2.9, 3.4, .815, M["label2"], 1)
    for t in T + [L]: t.matrix_world = Matrix.Translation((2.2, .4, 1.55)) @ Matrix.Rotation(rad(90), 4, "Y") @ Matrix.Rotation(rad(-90), 4, "Z") @ (Matrix.Translation((0, 0, 4.0)) if t is L else Matrix.Identity(4))
    v = q["cam"] == "p"; lens(q, (.6 if not v else -.2, -26, 19), (.6 if not v else -.2, .4, 1.6), 19 if not v else 17.4, (-2, -2.4, 2)); shoot(q); uvlook(q, [L0, L])
def lab_(f): return lambda q: (q.setdefault("bounces", 18), q.setdefault("ev", 1.3), f(q))
run(lambda q: {"room": room, "wall": wall, "tube": lab_(tube_), "dish": lab_(dish), "warm": lab_(warm), "cold": lab_(cold), "bed": lab_(bed)}[q["kind"]](q))
