// The editions the online Top 100 accepts, and the shape of their tournament, used to check results.
// Adding an edition: import its stages.json and edition.json below and add it to EDITIONS.

import celticStages from '../../editions/celtic/data/meta/stages.json' with { type: 'json' };
import celticEdition from '../../editions/celtic/data/edition.json' with { type: 'json' };
import beatlesStages from '../../editions/beatles/data/meta/stages.json' with { type: 'json' };
import beatlesEdition from '../../editions/beatles/data/edition.json' with { type: 'json' };
import glasgowStages from '../../editions/glasgow/data/meta/stages.json' with { type: 'json' };
import glasgowEdition from '../../editions/glasgow/data/edition.json' with { type: 'json' };
import scottishFootballStages from '../../editions/scottish-football/data/meta/stages.json' with { type: 'json' };
import scottishFootballEdition from '../../editions/scottish-football/data/edition.json' with { type: 'json' };
import britpopStages from '../../editions/britpop/data/meta/stages.json' with { type: 'json' };
import britpopEdition from '../../editions/britpop/data/edition.json' with { type: 'json' };
import oasisStages from '../../editions/Oasis/data/meta/stages.json' with { type: 'json' };
import oasisEdition from '../../editions/Oasis/data/edition.json' with { type: 'json' };
import creationStages from '../../editions/Creation/data/meta/stages.json' with { type: 'json' };
import creationEdition from '../../editions/Creation/data/edition.json' with { type: 'json' };
import christmasStages from '../../editions/Christmas/data/meta/stages.json' with { type: 'json' };
import christmasEdition from '../../editions/Christmas/data/edition.json' with { type: 'json' };
import sevcoStages from '../../editions/Sevco/data/meta/stages.json' with { type: 'json' };
import sevcoEdition from '../../editions/Sevco/data/edition.json' with { type: 'json' };
import factoryStages from '../../editions/factory/data/meta/stages.json' with { type: 'json' };
import factoryEdition from '../../editions/factory/data/edition.json' with { type: 'json' };

export function describeEdition(stagesFile, edition) {
  const stages = [...stagesFile.stages].sort((a, b) => a.order - b.order);
  const restart = stages.findIndex((s) => s.key === edition?.seasons?.restartStage);
  return {
    stages,
    rounds: stages.length,                 // questions in a first season
    restartIndex: Math.max(0, restart),    // later seasons start at this stage
    board: edition?.top100?.board,         // this edition's own fresh board, if it has one (else BOARD in handlers.js)
  };
}

export const EDITIONS = {
  celtic: describeEdition(celticStages, celticEdition),
  beatles: describeEdition(beatlesStages, beatlesEdition),
  glasgow: describeEdition(glasgowStages, glasgowEdition),
  'scottish-football': describeEdition(scottishFootballStages, scottishFootballEdition),
  britpop: describeEdition(britpopStages, britpopEdition),
  // Keyed by the id in each edition.json (what the game sends), not the folder name: the Oasis folder is "Oasis"
  oasis: describeEdition(oasisStages, oasisEdition),
  Creation: describeEdition(creationStages, creationEdition),
  Christmas: describeEdition(christmasStages, christmasEdition),
  Sevco: describeEdition(sevcoStages, sevcoEdition),
  factory: describeEdition(factoryStages, factoryEdition),
};
