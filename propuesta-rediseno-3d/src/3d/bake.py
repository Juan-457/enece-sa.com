import bpy, time
bpy.ops.wm.open_mainfile(filepath='/workspace/enece-propuesta/src3d/hi.blend')
sc=bpy.context.scene
hi=bpy.data.objects['potato_hi']
# hi material: vertex color as emission+diffuse
mat=bpy.data.materials.new('hi'); mat.use_nodes=True; nt=mat.node_tree
bsdf=nt.nodes['Principled BSDF']; vc=nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name='Color'
nt.links.new(vc.outputs['Color'],bsdf.inputs['Base Color']); bsdf.inputs['Roughness'].default_value=0.6
hi.data.materials.clear(); hi.data.materials.append(mat)
# low
lo=hi.copy(); lo.data=hi.data.copy(); lo.name='potato'; sc.collection.objects.link(lo)
bpy.ops.object.select_all(action='DESELECT'); lo.select_set(True); bpy.context.view_layer.objects.active=lo
r=lo.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=0.006; bpy.ops.object.modifier_apply(modifier='r')
print('REMESH F',len(lo.data.polygons))
m=lo.modifiers.new('d','DECIMATE'); m.ratio=min(1.0,40000/ (2*len(lo.data.polygons))); bpy.ops.object.modifier_apply(modifier='d')
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.quads_convert_to_tris(); bpy.ops.object.mode_set(mode='OBJECT')
print('LOW TRIS',len(lo.data.polygons))
bpy.ops.object.shade_smooth()
sm=lo.copy(); sm.data=lo.data.copy(); sc.collection.objects.link(sm)
bpy.ops.object.select_all(action='DESELECT'); sm.select_set(True); bpy.context.view_layer.objects.active=sm
md=sm.modifiers.new('s','SMOOTH'); md.factor=1.0; md.iterations=120; bpy.ops.object.modifier_apply(modifier='s')
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=1.05, island_margin=0.006, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
src=sm.data.uv_layers.active.data
if not lo.data.uv_layers: lo.data.uv_layers.new(name='UVMap')
dst=lo.data.uv_layers.active.data
for i in range(len(src)): dst[i].uv=src[i].uv
print('ISLAND-SRC loops',len(src),len(dst))
bpy.data.objects.remove(sm)
bpy.ops.object.select_all(action='DESELECT'); lo.select_set(True); bpy.context.view_layer.objects.active=lo
# low material with image nodes
imgs={}
for n,res,cs in (('albedo',2048,'sRGB'),('normal',2048,'Non-Color'),('ao',1024,'Non-Color')):
    im=bpy.data.images.new(n,res,res); im.colorspace_settings.name=cs; imgs[n]=im
lm=bpy.data.materials.new('potato'); lm.use_nodes=True; lnt=lm.node_tree
lo.data.materials.clear(); lo.data.materials.append(lm)
tex=lnt.nodes.new('ShaderNodeTexImage')
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.use_denoising=False
bk=sc.render.bake; bk.use_selected_to_active=True; bk.cage_extrusion=0.015; bk.max_ray_distance=0.05; bk.margin=16
def bake(name,typ,samples,**kw):
    tex.image=imgs[name]; lnt.nodes.active=tex
    sc.cycles.samples=samples
    bpy.ops.object.select_all(action='DESELECT'); hi.select_set(True); lo.select_set(True); bpy.context.view_layer.objects.active=lo
    t=time.time(); bpy.ops.object.bake(type=typ,**kw); print('BAKED',name,time.time()-t)
    imgs[name].filepath_raw=f'/workspace/enece-propuesta/src3d/out/{name}.png'; imgs[name].file_format='PNG'; imgs[name].save()
bk.use_pass_direct=False; bk.use_pass_indirect=False; bk.use_pass_color=True
bake('albedo','DIFFUSE',1,pass_filter={'COLOR'})
bake('normal','NORMAL',1)
bake('ao','AO',64)
bpy.data.objects.remove(hi)
bpy.ops.wm.save_as_mainfile(filepath='/workspace/enece-propuesta/src3d/low.blend')
