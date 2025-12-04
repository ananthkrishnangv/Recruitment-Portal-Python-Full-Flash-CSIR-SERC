
from datetime import datetime
from dateutil.relativedelta import relativedelta

def compute_age_on(dob_iso: str, crucial_date_iso: str):
    dob = datetime.fromisoformat(dob_iso)
    cd = datetime.fromisoformat(crucial_date_iso)
    r = relativedelta(cd, dob)
    return r.years

def check(dob: str, category: str, crucial_date: str, overrides: dict | None):
    age = compute_age_on(dob, crucial_date)
    notes = []
    ageMin = overrides.get('ageMin') if overrides else None
    baseMax = overrides.get('ageMax') if overrides else None
    relax = 0
    if overrides and 'relaxations' in overrides:
        relax = overrides['relaxations'].get(category, 0)
    cap = overrides.get('cap') if overrides else None
    eff_max = baseMax + relax if baseMax else None
    if cap and eff_max:
        eff_max = min(eff_max, cap)
    ok = True
    if ageMin and age < ageMin:
        ok = False
        notes.append(f"Age {age} below minimum {ageMin}")
    if eff_max and age > eff_max:
        ok = False
        notes.append(f"Age {age} above maximum {eff_max} (base {baseMax} + relax {relax})")
    return { 'age': age, 'ageOk': ok, 'notes': notes, 'limits': { 'min': ageMin, 'max': eff_max } }
