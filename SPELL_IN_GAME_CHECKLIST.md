# Vérifications en jeu — durées et effets internes restants

Les durées déjà confirmées pour Sram, Féca, Osamodas, Enutrof, Écaflip, Xélor,
Crâ et Sadida sont appliquées dans le catalogue. Cette liste ne garde que les
points non résolus par DofusDB.

| Classe | Sort | À confirmer en jeu | Donnée DofusDB |
|---|---|---|---|
| Sacrieur | Mutilation | Bouclier au relancer selon l'état | Deux paliers, 15 et 25 bouclier ; relation exacte non exposée |
| Sacrieur | Couronne d'Épines | Durée du renvoi | Effet `1223`, durée `0` |
| Iop | Bond | Durée du malus de dommages reçus | Effet `1163`, durée `0` |
| Iop | Massacre | Durées du malus de dommages reçus et du renvoi | Effets `1163` et `1223`, durées `0` |
| Pandawa | Distillation | Durée du poison | Poison décrit, ligne de dégâts à durée `0` |
| Eliotrope | Affliction | Durée du poison | Poison décrit, ligne de dégâts à durée `0` |
| Eliotrope | Extinction | Durée du poison | État interne `3793`, durée `0` |
| Eliotrope | Orgueil | Durée du renvoi | Effet `1223`, durée `0` |
| Ouginak | Vertèbre | Durée du poison | Poison décrit, ligne de dégâts à durée `0` |
| Huppermage | Runification, Empreinte, Bouclier Élémentaire | Effets internes liés aux runes | Sorts internes `2794` non synchronisés |
| Forgelance | Javelot-foudre, Oriflamme, Renommée, Étreinte de Valkyr, Éclipse | Effets internes / déclenchements | Sorts internes `2794` non synchronisés |

## Procédure

1. Vérifier le sort au niveau concerné en jeu.
2. Ajouter la durée ou la règle confirmée au catalogue ciblé, sans modifier une
   règle générique DofusDB valide.
3. Retirer la ligne de ce fichier et reporter seulement le résultat utile dans
   `SPELL_RULEBOOK.md` si une nouvelle règle générale est découverte.
