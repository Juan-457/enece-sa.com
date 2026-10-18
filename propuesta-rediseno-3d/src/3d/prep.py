import bpy
bpy.ops.wm.open_mainfile(filepath='/workspace/enece-propuesta/src3d/joined.blend')
o=bpy.data.objects['Object_2']
bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
for x in list(bpy.context.scene.objects):
    if x.type=='EMPTY': bpy.data.objects.remove(x)
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY',center='BOUNDS'); o.location=(0,0,0)
s=1.0/max(o.dimensions); o.scale=(s,s,s); bpy.ops.object.transform_apply(scale=True)
o.name='potato_hi'
print('DIMS',o.dimensions)
bpy.ops.wm.save_as_mainfile(filepath='/workspace/enece-propuesta/src3d/hi.blend')
