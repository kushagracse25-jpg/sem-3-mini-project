import { Router } from 'express';
import { all } from '../db/database.js';

const router = Router();

function parseScheme(row) {
  return {
    ...row,
    eligibility_rules: JSON.parse(row.eligibility_rules || '{}'),
    documents_required: JSON.parse(row.documents_required || '[]'),
  };
}

router.get('/', (_req, res) => {
  const rows = all('SELECT * FROM schemes WHERE active = 1 ORDER BY id ASC');
  res.json({ items: rows.map(parseScheme) });
});

router.post('/check-eligibility', (req, res) => {
  const {
    age = 30,
    hasApprovedCov = false,
    yearsOfVending = 1,
    vendingType = 'stationary',
    usesUpi = true,
    sellsFood = false,
  } = req.body;

  const rows = all('SELECT * FROM schemes WHERE active = 1 ORDER BY id ASC').map(parseScheme);

  const results = rows.map((scheme) => {
    const rules = scheme.eligibility_rules;
    const reasons = [];
    let eligible = true;

    if (rules.minAge && Number(age) < rules.minAge) {
      eligible = false;
      reasons.push(`Minimum age is ${rules.minAge} years.`);
    }
    if (rules.maxAge && Number(age) > rules.maxAge) {
      eligible = false;
      reasons.push(`Maximum eligible age is ${rules.maxAge} years.`);
    }
    if (rules.requiresApprovedCov && !hasApprovedCov) {
      eligible = false;
      reasons.push('Requires an approved Certificate of Vending (COV) or TVC Letter.');
    }
    if (rules.minYearsVending && Number(yearsOfVending) < rules.minYearsVending) {
      eligible = false;
      reasons.push(`Requires at least ${rules.minYearsVending} year(s) of street vending.`);
    }
    if (scheme.slug === 'svanidhi-digital-cashback' && !usesUpi) {
      eligible = false;
      reasons.push('Requires an active UPI QR merchant account.');
    }
    if (scheme.slug === 'fssai-street-food-hygiene' && !sellsFood) {
      eligible = false;
      reasons.push('Specifically for street food, tea, juice, or beverage vendors.');
    }

    if (eligible) {
      reasons.push('You meet all age, registration, and category criteria!');
    }

    return {
      ...scheme,
      eligible,
      reasons,
    };
  });

  res.json({
    matchedCount: results.filter((r) => r.eligible).length,
    items: results,
  });
});

export default router;
