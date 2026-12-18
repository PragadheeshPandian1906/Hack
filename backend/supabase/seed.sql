insert into scholarships (name, provider, description, category, award_amount, minimum_cgpa, maximum_family_income, eligibility_criteria, required_documents, opening_date, deadline, is_active)
values
  ('National Merit Scholarship','Ministry of Education','Supports high-achieving undergraduate students from financially modest households.','Merit',50000,8,300000,'{"eligible_degrees":["Engineering","Science","Arts"],"eligible_states":["Tamil Nadu","Karnataka","Kerala"]}','["Income Certificate","Academic Marksheet","Identity Proof"]','2026-10-01','2027-01-31',true),
  ('Women in Engineering Grant','Tech Foundation India','Encourages women pursuing engineering and technology degrees.','Engineering',75000,7.5,500000,'{"eligible_degrees":["Engineering"],"gender":["Female"]}','["Bonafide Certificate","Academic Marksheet","Bank Passbook"]','2026-11-01','2027-02-15',true),
  ('State Sports Excellence Award','State Youth Council','For students demonstrating outstanding achievement in recognized sports.','Sports',40000,6,450000,'{"eligible_degrees":["Any"]}','["Sports Certificate","Academic Marksheet","Identity Proof"]','2026-12-01','2027-03-10',true)
on conflict do nothing;
