import { chineseTopics, chineseTopicPath, chineseTopicSettings } from './chinese-topics.js';

// Curated search landing pages; arbitrary editor settings remain query parameters.
export const paperTemplates = {
  '/5mm-graph-paper': {
    type: 'graph', name: '5 mm Graph Paper', short: '5 mm grid',
    title: '5mm Graph Paper – Free Printable PDF, A4 & Letter',
    description: 'Download free 5mm graph paper PDFs in A4 or US Letter. Each square measures 5 mm when printed at 100% scale.',
    settings: { size: 'a4', spacing: 5, spacingUnit: 'mm' },
    intro: 'Start with a 5 mm square grid on A4 paper. Two squares measure one centimeter, making this sheet useful for math exercises, small diagrams, and pixel art. Download the US Letter version if that is the paper in your printer.',
    details: [
      ['Check the scale', 'Print at Actual Size or 100%. Ten squares should measure 50 mm from line center to line center. Disable Fit to page if the measurement is smaller.'],
      ['Mark centimeter blocks', 'Choose bold lines every two squares for 1 cm blocks, or every ten squares to count a cross-stitch chart in groups of ten.'],
      ['Keep the grid readable', 'Use a light grid for pencil work or choose a darker line color for photocopies. Changing the sheet size preserves the 5 mm spacing.'],
    ],
    faq: [['Is 5 mm the same as five squares per inch?', 'No. Five squares per inch means a 5.08 mm grid. This template uses exactly 5 mm; for an inch-based grid, change Grid spacing to inches and choose 1/5.']],
  },
  '/1cm-graph-paper': {
    type: 'graph', name: '1 cm Graph Paper', short: '1 cm grid',
    title: '1 cm Graph Paper – Free Printable PDF, A4 & US Letter',
    description: 'Print a free 1 cm grid on A4 or US Letter paper. Each square measures 10 mm on every side at actual size, with the same line weight throughout.',
    settings: { size: 'a4', spacing: 10, spacingUnit: 'mm', majorEvery: 0, margin: 12, lineWeightPt: 0.5 },
    intro: 'Each square covers one square centimeter. Use the grid to measure a drawing, count the area of a shape or compare rectangles with the same perimeter. All lines have the same weight, so you can start anywhere on the sheet.',
    details: [
      ['Check four squares with a ruler', 'Print at 100% and measure from the first grid line to the fifth. The four spaces should span 40 mm both across and down. If they come up short, turn off Fit to page.'],
      ['Measure a rectangle', 'Draw a rectangle six squares wide and four squares tall. Its 24 squares cover 24 cm². Trace the outside edge to find its perimeter of 20 cm.'],
      ['Try the same perimeter', 'Draw an eight-by-two rectangle beside the first one. Both outlines measure 20 cm, but the second rectangle covers only 16 cm². Shade the squares to compare the areas.'],
    ],
    faq: [
      ['Is 1 cm graph paper the same as 10 mm graph paper?', 'Yes. Each side measures 10 mm, or 1 cm. On a 5 mm grid you would need a block of two squares across and two down to cover the same area.'],
      ['Can I add a darker line every five centimeters?', 'Choose Customize this template and set Bold grid lines to every five squares. Keep the spacing at 10 mm.'],
    ],
  },
  '/quarter-inch-graph-paper': {
    type: 'graph', name: '1/4 Inch Graph Paper', short: '¼ inch grid',
    title: '1/4 Inch Graph Paper – Free Printable PDF',
    description: 'Download quarter-inch graph paper PDFs with four squares per inch. Available in US Letter and A4.',
    settings: { size: 'letter', spacing: 6.35, spacingUnit: 'in' },
    intro: 'This quarter-inch grid has four squares per inch and is available in US Letter and A4. Use it for arithmetic, scale drawings, or a room layout. Each square measures 6.35 mm on a print made at 100% scale.',
    details: [
      ['Draw a room to scale', 'If one square represents one foot, a 12-by-10-foot room occupies 12 by 10 squares. Write the scale on your drawing before adding furniture.'],
      ['Make one-inch blocks', 'Set Bold grid lines to every four squares. Each bold block then measures one inch on the printed sheet.'],
      ['Print on A4', 'Select A4 without changing the spacing. Match your printer paper to the PDF and print at Actual Size; four squares should measure exactly one inch.'],
    ],
    faq: [['Is this the same as 5 mm graph paper?', 'No. A quarter-inch square is 6.35 mm wide, so it is larger than a 5 mm square. Use the 5 mm template when an assignment specifies metric graph paper.']],
  },
  '/college-ruled-paper': {
    type: 'lined', name: 'College Ruled Paper', short: 'College ruled',
    title: 'College Ruled Paper – Free Printable PDF, Letter & A4',
    description: 'Download free college ruled paper with 9/32-inch line spacing and a left margin. Print US Letter or A4 sheets for class notes and binder refills.',
    settings: { size: 'letter', spacing: 25.4 * 9 / 32, spacingUnit: 'in', ruleMargin: 32 },
    intro: 'Make notebook paper with 9/32-inch ruling, approximately 7.14 mm between lines. The US Letter download uses notebook-sized paper with a left margin guide and space for a heading. Download a single sheet, then print as many copies as you need.',
    details: [
      ['Choose ruling for your handwriting', 'College ruling fits more writing than 11/32-inch wide ruling. For larger handwriting, change Line spacing to Wide ruled in the editor.'],
      ['Leave space for your binder', 'The left guide marks where writing begins. Adjust the page margin separately if you need to keep the horizontal lines clear of punched holes.'],
      ['Match your notebook', 'Measure ten line gaps in your notebook. College ruling spans about 71.44 mm across ten gaps. Print a test sheet at 100% before making a full set.'],
    ],
    faq: [['Can I remove the red margin line?', 'Yes. Open Margin lines and turn off the left margin guide. You can also change its position and color while keeping the college ruling.']],
  },
  '/wide-ruled-paper': {
    type: 'lined', name: 'Wide Ruled Paper', short: 'Wide ruled',
    title: 'Wide Ruled Paper – Free Printable PDF, US Letter & A4',
    description: 'Print wide ruled notebook paper with 11/32-inch lines, a red left margin and space for a heading. Download a free US Letter or A4 PDF.',
    settings: { size: 'letter', spacing: 25.4 * 11 / 32, spacingUnit: 'in', ruleMargin: 32, headingSpace: 32 },
    intro: 'Give larger handwriting room with 11/32 inch (8.73 mm) between lines. Write your name and the date in the space at the top, then use the red margin for question numbers or corrections.',
    details: [
      ['Match an existing notebook', 'Measure from the first blue line to the eleventh. Those ten spaces span about 87.3 mm on wide ruled paper and 71.4 mm on college ruled paper.'],
      ['Set up a spelling quiz', 'Write the word number to the left of the red line and the answer to the right. Leave every other line free for corrections.'],
      ['Adjust the heading and margin', 'The first blue line sits 32 mm below the top edge. The red guide sits 32 mm from the left edge. You can adjust either distance independently in the generator.'],
    ],
    faq: [
      ['How many lines are on each sheet?', 'The US Letter PDF has 29 writing lines. The taller A4 sheet has 31, with the same spacing between lines.'],
      ['Can I print wide ruled paper without the red line?', 'Choose Customize this template, open Margin lines and set the left guide to zero. The blue lines keep their 11/32-inch spacing.'],
    ],
  },
  '/cornell-notes-template': {
    type: 'cornell', name: 'Cornell Notes Template', short: 'Cornell notes template',
    title: 'Cornell Notes Template – Free Printable A4 & US Letter PDF',
    description: 'Print a Cornell notes template for class with a 25% cue column, 8 mm ruled notes and a 40 mm summary area. Download a free A4 or US Letter PDF.',
    settings: {
      size: 'a4', noteHeader: 'course', sectionLabels: true, noteStyle: 'lined', spacing: 8,
      cueWidth: 25, cueRuling: 'blank', summaryHeight: 40, summaryRuling: 'blank',
    },
    intro: 'Print a blank Cornell notes sheet with space for your course, topic and date. Both paper sizes include labeled sections for cues, notes and a summary.',
    details: [
      ['Take notes on the right', 'Write one idea per line during class. Leave a little space between ideas so you can add a detail or sketch later.'],
      ['Turn notes into questions', 'After class, write a question in the left column beside each idea. Cover the notes with a spare sheet and try to answer using only the questions.'],
      ['Summarize from memory', 'Use the bottom section to connect the main ideas in one or two sentences. Check your summary against the notes and add anything you missed.'],
    ],
    faq: [
      ['Is the water cycle example printed on the sheet?', 'The example appears only on this page. Both PDFs leave the cue column, notes and summary blank for you to fill in.'],
      ['Can I add lines to the summary area?', 'Yes. Choose Customize this template and set Summary ruling to Lined. You can also change the summary height or widen the cue column for longer questions.'],
    ],
  },
  '/primary-writing-paper': {
    type: 'handwriting', name: 'Primary Writing Paper', short: 'Primary writing',
    title: 'Primary Writing Paper – Free Three-Line PDF, A4 & US Letter',
    description: 'Print free primary writing paper with half-inch rows, a dashed midline and a red baseline. Choose a blank A4 or US Letter PDF for handwriting practice.',
    settings: {
      size: 'a4', practiceRuling: 'three', spacing: 12.7, rowGap: 6, lowercaseHeight: 50,
      midlineStyle: 'dashed', baselineColor: '#c56b72', practiceText: '',
    },
    intro: 'Practice tall and short letters on the same row. The solid blue top line and red baseline are half an inch apart. A dashed line halfway between them shows where small letters like o should reach.',
    details: [
      ['Start with O and o', 'Draw a capital O from the top line to the red baseline. Next to it, draw a lowercase o between the dashed line and the baseline. Both letters rest on the same line.'],
      ['Add a tail', 'Write a lowercase p beside the o. Keep its round part the same height as the o and extend the stem into the 6 mm gap below the baseline.'],
      ['Make a model row', 'Open Practice text in the generator and enter O o p or a short word. The first row shows your example and the remaining rows stay blank for copying.'],
    ],
    faq: [
      ['How do I check the printed letter height?', 'Measure from the solid blue line to the red line in one row. The distance should be 12.7 mm (½ inch), with the dashed line 6.35 mm above the baseline.'],
      ['Are the example letters on the PDF?', 'Both downloads contain only the writing guides. You can reuse the same sheet for different letters, words or short sentences.'],
    ],
  },
  '/a4-dot-grid-paper': {
    type: 'dot', name: 'A4 Dot Grid Paper', short: 'A4 dot grid',
    title: 'A4 Dot Grid Paper – Free Printable 5 mm PDF',
    description: 'Download A4 dot grid paper with 5 mm spacing, 0.4 mm dots and room for binder holes. Print a weekly planner or journal refill on A4 or US Letter.',
    settings: { size: 'a4', dotLayout: 'square', spacing: 5, dotSize: 0.4, margin: 15 },
    intro: 'Make a full week fit across one A4 sheet. The 36 dots across each row give you 35 spaces, enough for seven equal columns. The grid leaves at least 15 mm clear on each edge for binding.',
    details: [
      ['Divide the week into seven days', 'Start at the first dot and count five spaces to the right. Draw a divider through the sixth dot, then repeat every five spaces. Each day gets a 25 mm column.'],
      ['Check the punch position', 'Lay a punched refill over a test print and line up the edges. If the holes reach the dots, increase the margin in the generator before printing more copies.'],
      ['Measure the grid', 'Measure from the center of the first dot to the center of the eleventh. You should get 50 mm across and 50 mm down when printed at actual size.'],
    ],
    faq: [
      ['How many dots fit on A4?', 'The 210 × 297 mm sheet has 36 columns and 54 rows. Each dot is 0.4 mm in diameter. The preview enlarges the dots for visibility.'],
      ['What changes on US Letter?', 'The Letter PDF keeps the 5 mm spacing and fits 38 columns and 50 rows. For the same seven-day layout, leave one space free on each side.'],
    ],
  },
  '/a5-dot-grid-paper': {
    type: 'dot', name: 'A5 Dot Grid Paper', short: 'A5 dot grid',
    title: 'A5 Dot Grid Paper – Free 5mm Printable PDF',
    description: 'Download a free A5 dot grid PDF for journals and planner refills. The sheet measures 148 × 210 mm with dots spaced 5 mm apart.',
    settings: { size: 'a5', spacing: 5, spacingUnit: 'mm', dotLayout: 'square', dotSize: 0.35 },
    intro: 'This journal insert starts with a 5 mm square dot grid on an A5 sheet measuring 148 × 210 mm. The small dots guide handwriting and boxes without surrounding every entry with solid lines.',
    details: [
      ['Plan a weekly spread', 'Sketch your columns before adding labels. Seven columns four gaps wide need 140 mm, so use a two-page spread or narrower columns when leaving binding margins on A5.'],
      ['Fit your binder', 'Measure the paper in your planner first: not every small planner uses A5. Adjust the margin to keep the dots outside the punched area.'],
      ['Print at the correct size', 'For a direct A5 print, choose A5 in the printer and use Actual Size. If printing on a larger sheet, keep 100% scale and trim to 148 × 210 mm.'],
    ],
    faq: [['Can I make the dots darker or further apart?', 'Yes. Change Dot color, Dot diameter, or Dot spacing in the editor. A 6 mm or 7 mm spacing leaves more room for larger handwriting.']],
  },
  '/blank-guitar-tab': {
    type: 'music', name: 'Blank Guitar TAB', short: 'Guitar TAB',
    title: 'Blank Guitar TAB – Free Printable Six-String PDF',
    description: 'Print blank guitar tablature on A4 or US Letter. Each PDF has eight six-line TAB systems with 2.5 mm spacing and no bar lines.',
    settings: { size: 'a4', musicTemplate: 'guitar', staffCount: 8, staffSpacing: 2.5, measures: 0, color: '#000000' },
    intro: 'Write a fingerpicking pattern one string at a time. In standard tuning, the top line is the high E string and the bottom line is the low E. Each of the eight rows starts with TAB and leaves the rhythm up to you.',
    details: [
      ['Start with the bass part', 'Play just the notes you pick with your thumb. Write each fret number on its string, using 0 for an open string. Leave a little space between bass notes for the melody.'],
      ['Add the melody', 'Stack two numbers vertically when you pluck the strings together. Place a melody note to the right of the bass note if it comes later. Add beat counts above the lines to remember the timing.'],
      ['Mark your own measures', 'The printable sheets have no bar lines. Draw a bar where each measure ends, or set Measures per system in the generator to divide every row evenly.'],
    ],
    faq: [
      ['Does the fingering example appear on the PDF?', 'Both downloads leave all six strings blank. The example on this page shows how to combine a bass note with a melody.'],
      ['Can I use this sheet for drop D?', 'Yes. Write D beside the bottom line to remind yourself that the open sixth string is tuned down to D. The other five lines stay the same.'],
    ],
  },
  '/blank-piano-sheet-music': {
    type: 'music', name: 'Blank Piano Sheet Music', short: 'Piano manuscript',
    title: 'Blank Piano Sheet Music – Free Printable Grand Staff PDF',
    description: 'Download free blank piano sheet music PDFs with paired treble and bass staves. Available in A4 and US Letter.',
    settings: { size: 'a4', musicTemplate: 'piano', color: '#000000' },
    intro: 'Start with a piano grand staff: a treble staff for the right hand and a bass staff for the left, joined by a brace. This blank manuscript is ready for composing, copying a short exercise, or writing down a melody and accompaniment.',
    details: [
      ['Leave room for notes', 'Increase the staff line spacing for younger students or handwritten ledger lines. Larger staves reduce the number of complete systems that fit on a sheet.'],
      ['Set up an exercise', 'Use the music controls to add a key signature or time signature. Leave the notation blank when you want students to write those details themselves.'],
      ['Use the preview before printing', 'Choose A4 or US Letter to match your printer. Check that the desired systems fit, then download the PDF and print at 100%.'],
    ],
    faq: [['Can I print plain staves without piano clefs?', 'Yes. Open the staff layout controls and choose Blank staff, or edit individual staves to remove their clefs. The music staff generator also supports choir, guitar TAB, and percussion layouts.']],
  },
  '/coordinate-plane-10': {
    type: 'coordinate', name: 'Coordinate Plane −10 to 10', short: '−10 to 10 plane',
    title: 'Coordinate Plane −10 to 10 – Free Printable PDF',
    description: 'Download a free coordinate plane PDF with numbered axes from -10 to 10. Includes all four quadrants in A4 or US Letter.',
    settings: { size: 'a4', quadrants: 'four', xMin: -10, axisRange: 10, yMin: -10, yRange: 10, showNumbers: true, labelEvery: 1 },
    intro: 'Print a Cartesian coordinate plane with both axes running from −10 to 10. All four quadrants are visible, with one grid interval per unit. Use this numbered template for plotting points. To create a labeling exercise, open the generator and turn off axis numbers.',
    details: [
      ['Practice ordered pairs', 'Start at the origin. For (3, −2), move three units right and two units down. Plot points in all four quadrants to practice positive and negative coordinates.'],
      ['Draw a simple function', 'Choose x values, calculate the matching y values, and plot each point. Keep both coordinates between −10 and 10 so the points fit this template.'],
      ['Create a blank-axis worksheet', 'Turn Axis numbers off to leave room for students to label the scale. Change the axis range in the editor when your lesson needs a larger or smaller plane.'],
    ],
    faq: [['Does switching from A4 to Letter change the coordinate range?', 'No. The axes remain −10 to 10. The generator fits the drawing to the sheet; print at 100% for the scale shown in your PDF.']],
  },
};

for (const topic of chineseTopics) {
  paperTemplates[chineseTopicPath(topic)] = {
    type: 'chinese', name: `Chinese ${topic.name} Worksheet`, short: topic.name, topic,
    title: `Chinese ${topic.name} Worksheet – Free Printable PDF`,
    description: `Practice Chinese ${topic.name.toLowerCase()} characters with pinyin, stroke-order guides, tracing, and HSK levels. Free A4 and US Letter PDFs.`,
    settings: { size: 'a4', ...chineseTopicSettings(topic) },
    intro: topic.intro,
    details: [
      ['Try a short activity', topic.activity],
      ['Practice a few characters at a time', 'Start with one page. Read the pinyin, follow the numbered stroke stages, trace the faded characters, then write in the blank cells. Each unique character has one practice row.'],
      ['Adjust the support', 'Large Tian zi ge squares give beginners room to write. Switch to tracing every box for more guidance, or hide pinyin and stroke guides for a review exercise.'],
    ],
    faq: [
      ['Are these simplified or traditional characters?', 'These topic sets use simplified Chinese. You can replace the text in the generator to practice other characters.'],
      ['Is every character in this set HSK 1?', 'No. These are everyday learning themes, not HSK exam lists. The label beside each character shows its recognition level in the 2025 HSK 3.0 syllabus; HSK — means it is not listed.'],
      ['Does the PDF include all the characters?', 'Yes. Each download includes all worksheet pages for this topic. The preview shows the first page. Repeated characters appear once; the word list below shows complete words and meanings.'],
    ],
  };
}

export function templateFor(pathname) {
  return Object.hasOwn(paperTemplates, pathname) ? paperTemplates[pathname] : undefined;
}
