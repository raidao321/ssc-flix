// Local suggestions for unlabelled imports. Ambiguous questions remain unclassified.
const rules=[
 ['Quantitative Aptitude','Percentage',/\b(percent(?:age)?|per cent)\b|\d\s*%/i],
 ['Quantitative Aptitude','Profit and Loss',/\b(profit|loss|selling price|cost price|discount)\b/i],
 ['Quantitative Aptitude','Simple and Compound Interest',/\b(compound interest|simple interest|principal|per annum)\b/i],
 ['Quantitative Aptitude','Time and Work',/\b(work together|complete (?:the |a )?work|days to (?:finish|complete)|pipes? and cisterns?)\b/i],
 ['Quantitative Aptitude','Time, Speed and Distance',/\b(speed|distance|km\/h|kmph|train|boats? and streams?)\b/i],
 ['Quantitative Aptitude','Ratio and Proportion',/\b(ratio|proportion|in the ratio)\b|\b\d+\s*:\s*\d+\b/i],
 ['Quantitative Aptitude','Average',/\b(average|arithmetic mean)\b/i],
 ['Quantitative Aptitude','Geometry',/\b(triangle|circle|radius|diameter|quadrilateral|polygon|chord|tangent)\b/i],
 ['Quantitative Aptitude','Mensuration',/\b(volume|surface area|cuboid|cylinder|cone|sphere)\b/i],
 ['Quantitative Aptitude','Trigonometry',/\b(sin|cos|tan|cot|sec|cosec|trigonometry)\b/i],
 ['Quantitative Aptitude','Algebra',/\b(polynomial|quadratic|algebra|equation|factorise|factorize)\b/i],
 ['Quantitative Aptitude','Number System',/\b(hcf|lcm|divisibility|remainder|prime number|divisible)\b/i],
 ['Reasoning','Analogy',/\b(analogy|analogous|is related to .+ as .+ is related to)\b/i],
 ['Reasoning','Number Series',/\b(number series|next (?:number|term)|missing (?:number|term))\b/i],
 ['Reasoning','Coding and Decoding',/\b(cod(?:e|ed|ing|es)|decod(?:e|ed|ing))\b/i],
 ['Reasoning','Blood Relations',/\b(blood relation|maternal uncle|paternal aunt|sister of|brother of|father of|mother of)\b/i],
 ['Reasoning','Direction Sense',/\b(walks? (?:north|south|east|west)|facing (?:north|south|east|west)|direction sense)\b/i],
 ['Reasoning','Classification',/\b(odd (?:one|man) out|odd one|does not belong)\b/i],
 ['Reasoning','Syllogism',/\b(syllogism|statements? and conclusions?|conclusions? follow)\b/i],
 ['Reasoning','Ranking',/\b(rank(?:ing)?|from the (?:left|right) end)\b/i],
 ['English','Grammar',/\b(error spotting|spot the error|grammatically|voice|narration|spelling|misspelt|article|preposition)\b/i],
 ['English','Vocabulary',/\b(synonym|antonym|idiom|one word substitution|one-word substitution)\b/i],
 ['English','Cloze Test',/\b(cloze test|fill in the blank|fill in the blanks)\b/i],
 ['General Awareness','Polity',/\b(constitution|fundamental rights|parliament|lok sabha|rajya sabha|article \d+|supreme court)\b/i],
 ['General Awareness','History',/\b(mughal|mauryan|gupta dynasty|freedom movement|quit india|indus valley|battle of)\b/i],
 ['General Awareness','Geography',/\b(monsoon|plateau|latitude|longitude|river basin|himalayas)\b/i],
 ['General Awareness','Economy',/\b(gdp|inflation|monetary policy|fiscal deficit|reserve bank of india)\b/i],
 ['General Awareness','Biology',/\b(photosynthesis|blood cells|human body|vitamin|cell membrane)\b/i],
 ['General Awareness','Physics',/\b(refraction|electric current|newton|ohm|acceleration due to gravity)\b/i],
 ['General Awareness','Chemistry',/\b(chemical reaction|atomic number|periodic table|pH value|acid and base)\b/i]
];
const missing=v=>!String(v??'').trim()||/^(auto|unclassified|unspecified)$/i.test(String(v).trim());
export function classifyQuestion(prompt,subject='',chapter=''){
 const match=rules.find(([s,,pattern])=>(missing(subject)||s.toLowerCase()===String(subject).trim().toLowerCase()||
  (s==='Quantitative Aptitude'&&/^math(?:s|ematics)?$/i.test(subject))||
  (s==='General Awareness'&&/^(gk|general knowledge|general science)$/i.test(subject)))&&pattern.test(prompt));
 const inferredSubject=missing(subject), inferredChapter=missing(chapter);
 return {subject:inferredSubject?(match?.[0]||'Unclassified'):String(subject).trim(),
  chapter:inferredChapter?(match?.[1]||'Unclassified'):String(chapter).trim(),
  classificationReview:inferredSubject||inferredChapter};
}
