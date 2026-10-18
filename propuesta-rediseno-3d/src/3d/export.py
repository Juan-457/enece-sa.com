import bpy
bpy.ops.wm.open_mainfile(filepath='/workspace/enece-propuesta/src3d/low.blend')
lo=bpy.data.objects['potato']
mat=bpy.data.materials.new('potato_skin'); mat.use_nodes=True; nt=mat.node_tree
b=nt.nodes['Principled BSDF']
t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load('/workspace/enece-propuesta/src3d/out/albedo_ao.png')
n=nt.nodes.new('ShaderNodeTexImage'); n.image=bpy.data.images.load('/workspace/enece-propuesta/src3d/out/normal.png'); n.image.colorspace_settings.name='Non-Color'
nm=nt.nodes.new('ShaderNodeNormalMap')
nt.links.new(t.outputs['Color'],b.inputs['Base Color']); nt.links.new(n.outputs['Color'],nm.inputs['Color']); nt.links.new(nm.outputs['Normal'],b.inputs['Normal'])
b.inputs['Roughness'].default_value=0.62
lo.data.materials.clear(); lo.data.materials.append(mat)
for x in list(bpy.data.objects):
    if x!=lo: bpy.data.objects.remove(x)
bpy.ops.export_scene.gltf(filepath='/workspace/enece-propuesta/src3d/out/potato-raw.glb', export_format='GLB', export_image_format='WEBP', export_image_quality=88, export_apply=True)
