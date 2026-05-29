// Tesseract is loaded via CDN script tag in index.html as window.Tesseract

export async function recognizeReceipt(imageFile, onProgress) {
  const Tesseract = window.Tesseract
  if (!Tesseract) throw new Error('OCR engine not loaded yet. Please refresh and try again.')

  try {
    const result = await Tesseract.recognize(imageFile, 'eng', {
      workerPath: 'https://cdn.jsdelivr.net/npm/tesseract.js@7/dist/worker.min.js',
      logger: (m) => {
        if (!onProgress) return
        if (m.status === 'recognizing text') {
          onProgress(Math.round(m.progress * 100))
        } else if (m.status === 'loading tesseract core') {
          onProgress(5)
        } else if (m.status === 'initializing tesseract') {
          onProgress(10)
        } else if (m.status === 'loading language traineddata') {
          onProgress(20)
        } else if (m.status === 'initializing api') {
          onProgress(30)
        }
      },
    })
    return result.data.text
  } catch (err) {
    console.error('OCR error:', err)
    throw new Error('Could not read the receipt. Try a clearer photo.')
  }
}
