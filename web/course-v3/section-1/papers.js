// Projection text accompanies the verified original QP/MS crops in the course archive.
(() => {
  const folder = 'papers/';
  function paper(id, label, marks, prompt, questionSheets = 1, markingSheets = 1) {
    const sheets = (kind, count) => Array.from({ length: count }, (_, i) =>
      folder + id.toLowerCase() + '-' + kind + '-' + (i + 1) + '.png');
    return { label, marks, prompt, qp: sheets('qp', questionSheets), ms: sheets('ms', markingSheets) };
  }
  window.s1Papers = {
    E001: paper('E001', '9618/12 · May/June 2024 · 7(a)', 1,
      'A computer stores binary data.\nTick (✓) one box only to identify the largest file size.\n□ 3300 kibibytes\n□ 0.3 megabytes\n□ 3 mebibytes\n□ 3300 kilobytes'),
    E002: paper('E002', '9618/12 · May/June 2023 · 4(a–c)', 5,
      'Data in a computer is stored in binary form.\n(a) State the number of unique binary values that can be represented in 16 bits. [1]\n(b) Give the 8-bit one’s complement representation of the denary number −120. Show your working. [2]\n(c) Convert the hexadecimal number A04 into denary. Show your working. [2]', 1, 2),
    E003: paper('E003', '9618/13 · Oct/Nov 2024 · 8(b)', 3,
      'Explain how to convert the two’s complement integer 10011111 into denary. Give the denary value after conversion.'),
    E004: paper('E004', '9618/12 · May/June 2024 · 7(b)', 3,
      'A computer stores binary data.\nSubtract the denary number 10 from the denary number 100 using binary subtraction.\nShow your working.', 2),
    E005: paper('E005', '9618/11 · May/June 2024 · 7', 3,
      'Complete the binary addition. Show your working.\n  10011110\n  01100001\n+ 00011001'),
    E006: paper('E006', '9618/13 · Oct/Nov 2025 · 1(b–c)', 4,
      '(b) The file names of the sound recordings are stored using the ASCII character set.\nExplain how text is represented by the ASCII character set. [2]\n(c) Give two differences between the ASCII and UNICODE character sets. [2]'),
    E007: paper('E007', '9618/12 · Oct/Nov 2023 · 6(c)', 2,
      'A bitmap image has a resolution of 2048 pixels wide and 1024 pixels high.\nThe image has a bit depth of 10 bits per pixel.\nEstimate the file size of the bitmap image in mebibytes. Show your working.'),
    E008: paper('E008', '9618/12 · May/June 2024 · 2(d)(i–ii)', 5,
      'A computer game is being designed that users will be able to play using a virtual reality (VR) headset.\nThe computer can transmit a video made from bitmap images and vector graphic animations to the VR headset.\n(i) Describe how the data for a bitmapped image is encoded. [3]\n(ii) Describe the contents of a vector graphic drawing list. [2]', 2),
    E009: paper('E009', '9618/12 · Oct/Nov 2023 · 6(b)', 3,
      'Explain the impact of changing the sampling resolution on the accuracy of a sound recording.'),
    E010: paper('E010', '9618/13 · May/June 2024 · 2(b)(ii)', 2,
      'A photograph is stored as a bitmap image.\nThe photograph is compressed before being uploaded to a web server.\nExplain how run-length encoding (RLE) will compress the photograph.', 3),
  };
})();
