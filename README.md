[![CI](https://github.com/philipperackette/atelier-polynomes/actions/workflows/ci.yml/badge.svg)](https://github.com/philipperackette/atelier-polynomes/actions/workflows/ci.yml)

# Atelier polynômes

Racines rationnelles, critère d'Eisenstein, réduction modulo p et racines complexes d'un polynôme à coefficients entiers.

**En ligne :** https://philipperackette.github.io/atelier-polynomes/

## Vérifications automatiques

À chaque push et pull request, GitHub Actions lance ESLint et HTMLHint, puis des tests Playwright dans Chromium, sur écran d'ordinateur et de téléphone. Ils vérifient que chaque page s'ouvre sans erreur JavaScript ni défilement horizontal. Tests propres à ce site : les racines rationnelles (y compris quand 0 est racine), le critère d'Eisenstein, la réduction modulo p, les racines complexes et les exemples de l'interface.

Le site lui-même n'a aucune dépendance : `package.json` ne sert qu'à ces vérifications.

```bash
npm ci
npm run lint
npx playwright install chromium
npm test
```
