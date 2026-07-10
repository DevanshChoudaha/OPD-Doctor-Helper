// Common pediatric medicines for autocomplete — add/remove as needed.
// Format: "Generic Name (Brand / Brand)" so searching by brand name also works.

export const MEDICINES: string[] = [
  // Antipyretics / Analgesics
  'Paracetamol (Crocin / Dolo / Calpol)',
  'Ibuprofen (Brufen / Emflam)',
  'Nimesulide (Nimulid / Nise)',

  // Penicillins
  'Amoxicillin (Mox / Novamox)',
  'Amoxicillin-Clavulanate (Augmentin / Clavam)',
  'Cloxacillin (Clox)',
  'Ampicillin',

  // Cephalosporins
  'Cephalexin (Sporidex / Keflex)',
  'Cefixime (Taxim-O / Zifi)',
  'Cefpodoxime (Cepodem / Cefolac)',
  'Cefuroxime (Ceftum / Zinnat)',
  'Cefdinir (Cefdinir)',
  'Ceftriaxone injection (Monocef / Oframax)',

  // Macrolides
  'Azithromycin (Azee / Zithromax / Azithral)',
  'Clarithromycin (Klaricid / Claribid)',
  'Erythromycin (Erythrocin)',

  // Other Antibiotics
  'Cotrimoxazole / TMP-SMX (Septran / Bactrim)',
  'Doxycycline (Doxy / Doxt)',
  'Metronidazole (Flagyl / Metrogyl)',
  'Tinidazole (Tiniba)',
  'Nitrofurantoin (Macrobid)',
  'Clindamycin (Dalacin)',
  'Ciprofloxacin (Ciplox)',
  'Ofloxacin (Oflox)',

  // Antivirals
  'Acyclovir (Zovirax / Acivir)',
  'Oseltamivir (Tamiflu)',
  'Valacyclovir (Valcivir)',

  // Antifungals
  'Fluconazole (Zocon / Forcan)',
  'Clotrimazole cream (Canesten)',
  'Nystatin (Mycostatin)',
  'Griseofulvin',
  'Terbinafine (Lamisil)',

  // Antiparasitics
  'Albendazole (Zentel / Albenza)',
  'Mebendazole (Mebex)',
  'Ivermectin (Ivecop)',

  // Antihistamines
  'Cetirizine (Zyrtec / Okacet / Alerid)',
  'Levocetirizine (L-Cin / Levocet)',
  'Loratadine (Lorfast)',
  'Fexofenadine (Allegra)',
  'Chlorpheniramine (Piriton)',
  'Hydroxyzine (Atarax)',
  'Diphenhydramine (Benadryl)',

  // Cough / Cold
  'Ambroxol (Ambrodil / Mucosolvan)',
  'Bromhexine',
  'Guaifenesin',
  'Dextromethorphan (Alex / Kofarest)',
  'Acetylcysteine (Mucinac / Fluimucil)',
  'Salbutamol + Guaifenesin syrup',

  // Bronchodilators / Asthma
  'Salbutamol (Asthalin / Ventolin)',
  'Levosalbutamol (Levolin)',
  'Terbutaline (Bricanyl)',
  'Montelukast (Singulair / Montair)',
  'Montelukast + Levocetirizine (Montair LC)',
  'Theophylline + Etofylline (Deriphyllin)',
  'Ipratropium (Ipravent)',
  'Formoterol',

  // Inhaled (MDI / Nebuliser)
  'Budesonide inhaler (Budecort / Pulmicort)',
  'Fluticasone inhaler (Flohale / Flovent)',
  'Beclomethasone inhaler (Beclate)',
  'Salbutamol nebulisation (Asthalin respules)',
  'Ipratropium nebulisation (Ipravent respules)',
  'Budesonide nebulisation (Budecort respules)',

  // Steroids
  'Prednisolone (Wysolone / Omnacortil)',
  'Dexamethasone (Decadron / Dexona)',
  'Hydrocortisone',
  'Methylprednisolone (Medrol)',
  'Deflazacort (Decortil)',
  'Betamethasone',

  // GI — Antiemetics
  'Ondansetron (Emeset / Ondem)',
  'Domperidone (Domstal / Motilium)',
  'Metoclopramide (Perinorm)',
  'Promethazine (Phenergan)',

  // GI — Acid / Reflux
  'Omeprazole (Omez)',
  'Pantoprazole (Pan / Pantocid)',
  'Esomeprazole (Nexpro)',
  'Ranitidine (Zinetac)',

  // GI — Others
  'ORS (Electral / Pedialyte)',
  'Zinc (Zincovit drops)',
  'Lactulose (Duphalac)',
  'Bisacodyl (Dulcolax)',
  'Simethicone (Flatuna / Colicaid)',
  'Probiotic (Bifilac / Vizylac)',

  // Vitamins / Supplements
  'Vitamin D3 (Calcirol / Arachitol)',
  'Calcium + Vitamin D3 (Shelcal / Calcimax)',
  'Iron + Folic Acid (Tonoferon / Dexorange)',
  'Ferrous Sulfate',
  'Vitamin A drops (Arachitol)',
  'Vitamin B12 / Methylcobalamin (Cobalamin)',
  'Vitamin B Complex',
  'Multivitamin syrup (Polybion / Zincovit)',
  'Folic Acid',
  'Cholecalciferol sachet (D-rise 60K)',

  // Antiepileptics / Neuro
  'Sodium Valproate (Valparin / Epilim)',
  'Levetiracetam (Keppra / Levera)',
  'Carbamazepine (Tegretol / Mazetol)',
  'Phenobarbitone (Gardenal)',
  'Phenytoin (Eptoin)',
  'Clobazam (Frisium)',
  'Clonazepam (Rivotril)',
  'Diazepam (Calmpose)',

  // Topical — Skin
  'Mupirocin cream (Bactroban)',
  'Betamethasone + Clotrimazole cream (Candid B)',
  'Calamine lotion',
  'Permethrin cream (Scaboma)',
  'Zinc oxide cream',
  'Framycetin cream (Soframycin)',
  'Tacrolimus ointment (Protopic)',
  'Hydrocortisone cream',
  'Fusidic acid cream (Fucidin)',

  // Eye / Ear / Nasal drops
  'Ciprofloxacin eye drops (Ciplox)',
  'Tobramycin eye drops (Tobaflam)',
  'Xylometazoline nasal drops (Otrivin)',
  'Saline nasal drops / spray',
  'Ofloxacin ear drops (Locy)',

  // Cardiac / Diuretics (for referral/follow-up cases)
  'Furosemide (Lasix)',
  'Spironolactone (Aldactone)',
  'Enalapril (Envas)',
  'Propranolol (Inderal)',
  'Digoxin (Lanoxin)',
  'Amlodipine (Stamlo)',

  // Anti-TB (for reference)
  'Isoniazid (INH / Isokin)',
  'Rifampicin (Rimactane)',
  'Pyrazinamide',
  'Ethambutol (Combutol)',
];
