import zipfile
import os

zip_path = r'C:\asheng-football\cloud-server\cloud-server-deploy-20260527-v3.zip'
source_dir = r'C:\asheng-football\cloud-server'

with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zf:
    for root, dirs, files in os.walk(source_dir):
        for file in files:
            if file.endswith('.zip'):
                continue
            file_path = os.path.join(root, file)
            arcname = os.path.relpath(file_path, source_dir)
            zf.write(file_path, arcname)
            print(f'Added: {arcname}')

print(f'Done: {zip_path}')
