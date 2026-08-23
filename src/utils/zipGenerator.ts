import JSZip from 'jszip';
import { PYTHON_PROJECT_FILES } from '../data/pythonFiles';

export async function downloadProjectZip(onProgress?: (progress: number) => void): Promise<void> {
  const zip = new JSZip();

  // Root folder
  const rootFolder = zip.folder('ViperArcade');

  // Add all files
  PYTHON_PROJECT_FILES.forEach((file) => {
    rootFolder?.file(file.path, file.content);
  });

  // Generate zip blob
  const content = await zip.generateAsync(
    {
      type: 'blob',
      compression: 'DEFLATE',
      compressionOptions: { level: 9 },
    },
    (metadata) => {
      if (onProgress) {
        onProgress(metadata.percent);
      }
    }
  );

  // Trigger download
  const url = URL.createObjectURL(content);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'ViperArcade-v1.2.0-CrossPlatform-Source.zip';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
