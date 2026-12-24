// Additional official tasks. Page references and teaching roles are in TEACHING_REVIEW.md.
// The prompt follows the QP. The sample is a teaching answer; the MS crops are the official criteria.
window.s1ExtraPapers = {
  X01: {
    unit: 1, after: 'E001', title: 'Transfer task · Storage units', label: '9618/13 · May/June 2024 · Q1(a)', marks: 4,
    qp: ['papers/x01-qp-1.png'], ms: ['papers/x01-ms-1.png'],
    prompt: 'Complete the following description.\nA kibibyte has a __________ prefix. Three kibibytes is the same as __________ bytes.\nA megabyte has a __________ prefix. Two terabytes is the same as __________ gigabytes.',
    points: ['1 mark per gap: binary; 3072; decimal (or denary); 2000.'],
    sample: 'Binary; 3072 bytes (3 × 1024); decimal; 2000 gigabytes (2 × 1000).'
  },
  X02: {
    unit: 2, after: 'bcd-application', title: 'Knowledge recall · BCD applications', label: '9618/12 · May/June 2025 · Q2(c)', marks: 2,
    qp: ['papers/x02-qp-1.png'], ms: ['papers/x02-ms-1.png'],
    prompt: 'Give one application where Binary Coded Decimal (BCD) is used and justify its use.',
    points: ['1 mark: name a suitable application, e.g. an electronic numerical display.', '1 mark: link the reason to that application, e.g. the display needs individual decimal digits.'],
    sample: 'An electronic clock display can use BCD. Each decimal digit is encoded separately, so its code can be sent to the corresponding display digit.'
  },
  X03: {
    unit: 3, after: 'E005', title: 'Transfer task · Register arithmetic', label: '9618/11 · Oct/Nov 2025 · Q1(b)(i–ii)', marks: 3,
    qp: ['papers/x03-qp-1.png'], ms: ['papers/x03-ms-1.png'],
    prompt: '(i) The following binary addition is performed using 8-bit registers. Complete the calculation using binary addition.\n10110011 + 01111000 [1]\n(ii) Name and describe the error that can occur when binary addition is performed. [2]',
    points: ['(i) 1 mark: the register holds 00101011; the carry out is 1.', '(ii) 1 mark: identify overflow. 1 mark: explain that the available bits cannot represent the exact result.'],
    sample: '(i) 10110011 + 01111000 = 1 00101011. The eight stored bits are 00101011.\n(ii) Overflow: the true result falls outside the range that can be represented with the available bits.'
  },
  X04: {
    unit: 4, after: 'character-code-conversions', title: 'Transfer task · Character codes', label: '9618/13 · May/June 2025 · Q1(c)(ii)', marks: 3,
    qp: ['papers/x04-qp-1.png', 'papers/x04-qp-2.png'], ms: ['papers/x04-ms-1.png'],
    table: {
      headings: ['Character', 'Denary', '8-bit Binary', 'Hexadecimal'],
      rows: [['!', '33', '', '21'], ['L', '', '01001100', '4C'], ['ü', '252', '11111100', '']]
    },
    prompt: 'The student types a report on a computer in a history lesson. Some of the school’s computers use the extended ASCII character set.\nThe table gives some characters from the extended ASCII character set, their denary, 8-bit binary and hexadecimal numbers. Complete the table by filling in the missing numbers.',
    points: ['1 mark per blank: ! in binary = 00100001; L in denary = 76; ü in hexadecimal = FC.'],
    sample: '! : 00100001 in 8-bit binary.\nL : 76 in denary.\nü : FC in hexadecimal.'
  },
  X05: {
    unit: 5, after: 'frames-on-a-strip', title: 'Transfer task · Video file size', label: '9618/13 · Oct/Nov 2025 · Q7(b)', marks: 2,
    qp: ['papers/x05-qp-1.png', 'papers/x05-qp-2.png'], ms: ['papers/x05-ms-1.png'],
    prompt: 'A video is made of many bitmap images called frames. 30 frames are recorded every second.\nEach frame is 4000 pixels wide by 3000 pixels high. The video records using 16-bit colour depth.\nCalculate an estimate for the file size for one second of the video in gigabytes. Show your working.',
    points: ['1 mark: show the frame count and colour depth in the calculation, with conversion from bits to decimal GB.', '1 mark: 0.72 GB.'],
    sample: '4000 × 3000 × 16 × 30 = 5 760 000 000 bits. Divide by 8 to obtain bytes, then divide by 1 000 000 000 to obtain 0.72 GB.'
  },
  X06: {
    unit: 6, after: 'sound-settings-summary', title: 'Transfer task · Video doorbell', label: '9618/11 · May/June 2024 · Q2(d)', marks: 3,
    qp: ['papers/x06-qp-1.png', 'papers/x06-qp-2.png'], ms: ['papers/x06-ms-1.png'],
    prompt: 'A message is transmitted to a smartphone so that the person who lives in the house can watch the video. The videos are stored on the doorbell’s internal secondary storage device and overwritten when the secondary storage device is full.\nThe digital camera has a microphone which is used to record the sound for the video. The user changes the sampling rate that the microphone uses from 44.1 kHz to 88.2 kHz.\nDescribe how this change in sampling rate will affect the performance of the video doorbell.',
    points: ['Award 1 mark per point, up to 3.', 'Sending: transmission to the phone takes longer (1) because more data must be sent (1).', 'Storage: secondary storage fills sooner (1), so fewer recordings can be kept or older clips are overwritten more often (1).'],
    sample: 'There is more audio data for the same recording time, so sending a recording to the smartphone takes longer at the same transmission rate. The doorbell’s storage fills sooner, so older videos are overwritten more often.'
  },
  X07: {
    unit: 7, after: 'E010', title: 'Transfer task · Photograph compression', label: '9618/11 · May/June 2023 · Q1(c)(ii)', marks: 3,
    qp: ['papers/x07-qp-1.png', 'papers/x07-qp-2.png'], ms: ['papers/x07-ms-1.png'],
    prompt: 'The photographs are compressed before they are uploaded to a web server. Customers download the photographs from this web server.\nAn image can be compressed using run-length encoding (RLE). Explain the reasons why RLE may not reduce the file size of a bitmap image. Give one example in your answer.',
    points: ['Explanation: up to 2. RLE stores a colour with a run length; an image may have few runs of repeated adjacent colours; storing a count of 1 for each pixel adds data.', 'Example: 1 further mark. Show the colours of adjacent pixels and the resulting short runs in an image.'],
    sample: 'Here RLE stores the count first, then the colour. If neighbouring pixels keep changing colour, each count may be 1 and the counts add extra data. For example, a row of black, white, black pixels becomes (1,\u00a0black), (1,\u00a0white), (1,\u00a0black).'
  },
  X08: {
    unit: 7, after: 'stream-on-a-budget', title: 'Transfer task · Live video conferences', label: '9618/11 · May/June 2025 · Q2(b)(i–ii)', marks: 7,
    qp: ['papers/x08-qp-1.png', 'papers/x08-qp-2.png', 'papers/x08-qp-3.png'], ms: ['papers/x08-ms-1.png'],
    prompt: 'Programmers in a software development company take part in live video conferences to discuss their work. The live video conferences take place using real-time bit streaming. The video is compressed before it is transmitted.\n(b)(i) Explain the reasons why a video is compressed before it is transmitted using real-time bit streaming. [4]\n(ii) Identify whether the lossy or lossless compression method is more appropriate for real-time bit streaming. Justify your answer. [3]',
    points: ['(i) Up to 4. Video carries lots of data. A smaller stream needs less bandwidth. Less buffering helps people keep up. Slower connections can join.',
      '(ii) Up to 3 for reasons. Lossy alone earns 0. Compared with lossless, a smaller stream can need less bandwidth and pause less often. Credit an acceptable loss of detail, e.g. lower video resolution.'],
    sample: '(i) Video contains a lot of data. Compression reduces the number of bits that must arrive each second. A slower connection can then keep up, with fewer pauses while waiting for data, so participants can follow the discussion live.\n(ii) Use lossy compression. It can reduce the video size further than lossless coding, so less bandwidth is needed. For example, the image resolution could be lowered while the speakers’ faces remain clear enough for the meeting.'
  }
};
