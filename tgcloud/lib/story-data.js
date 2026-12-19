export const STORY = {
  "dailyStoryLimit": 6,
  "chapters": [
    {
      "id": "ch1",
      "number": 1,
      "title": "L'Intégration",
      "subtitle": "Du Choixpeau du PCS au Nano de Fermeture",
      "themeColor": "#f6c927",
      "mapBgKey": "histoire_ch1",
      "stages": [
        {
          "id": "ch1_s1",
          "number": "1-1",
          "title": "Rencontre avec l'asso",
          "speaker": "{ASSO}",
          "dialogue": "Le Choixpeau du PCS t'a assigné à {ASSO} ! Fais connaissance avec ta famille de parrainage.",
          "requiresFaction": true,
          "intro": [
            {
              "speakerId": "narrator",
              "text": "La représentation des assos et de la vie à CentraleSupélec est caricaturale et n'est là que pour créer un scénario drôle pour ce jeu."
            },
            {
              "speakerId": "pcs",
              "side": "left",
              "mood": "excited",
              "text": "Et tu es dans la famille {ASSO} !!!"
            },
            {
              "speakerId": "faction",
              "pose": "fille",
              "side": "right",
              "mood": "excited",
              "text": "Salut, bienvenue dans notre asso, on va bien s'amuser !"
            },
            {
              "speakerId": "faction",
              "pose": "fille",
              "side": "right",
              "text": "{ASSO_WELCOME}"
            }
          ],
          "outro": [
            {
              "speakerId": "faction",
              "pose": "mec",
              "side": "right",
              "text": "Bon, il faut aller au DT Hyris."
            }
          ],
          "enemyStatMult": 0.68,
          "xpReward": 25,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-008", "row": "front" },
            { "cardId": "BAJ-001", "row": "front" },
            { "cardId": "BAJ-011", "row": "back" },
            { "cardId": "BAJ-010", "row": "back" },
            { "cardId": "BAJ-002", "row": "back" }
          ]
        },
        {
          "id": "ch1_s2",
          "number": "1-2",
          "title": "Le DT Hyris",
          "speaker": "Hyris",
          "dialogue": "Projection de l'asso film Hyris : leurs blagues sont vraiment trop nulles, tu craques !",
          "intro": [
            {
              "speakerId": "hyris",
              "pose": "mec",
              "side": "right",
              "mood": "excited",
              "text": "Hello Carapute, j'espère que tu as passé de bonnes vacances sur l'île d'Epstein."
            },
            {
              "speakerId": "hyris",
              "pose": "fille",
              "side": "left",
              "text": "Hein ? Mais non Ouistiprout, j'étais au musée d'Einstein et c'était super intéressant."
            },
            {
              "speakerId": "player",
              "text": "Waouh, c'est trop chiant, il faut absolument que je me barre d'ici."
            }
          ],
          "outro": [
            {
              "speakerId": "hyris",
              "pose": "mec",
              "side": "right",
              "text": "Ah merde, il y a un bug de régie, attendez normalement on repart dans 30 min !"
            }
          ],
          "enemyStatMult": 0.72,
          "xpReward": 30,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-012", "row": "front" },
            { "cardId": "BAJ-001", "row": "front" },
            { "cardId": "BAJ-015", "row": "back" },
            { "cardId": "BAJ-010", "row": "back" },
            { "cardId": "BAJ-011", "row": "back" }
          ]
        },
        {
          "id": "ch1_s3",
          "number": "1-3",
          "title": "Le Nano",
          "speaker": "Mec Bourré",
          "dialogue": "Petite soirée Nano sur le campus… et un mec bourré ultra relou te barre la route.",
          "intro": [
            {
              "speakerId": "mec_bourre",
              "side": "right",
              "mood": "excited",
              "text": "Hé, viens, on fait un concours de balayettes, tu vas voir, c'est trop drôle."
            },
            {
              "speakerId": "player",
              "text": "Mais il est complètement défoncé !"
            }
          ],
          "outro": [
            {
              "speakerId": "player",
              "text": "Bon, je l'ai déposé au coin chill."
            }
          ],
          "enemyStatMult": 0.76,
          "xpReward": 35,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-008", "row": "front" },
            { "cardId": "BAJ-012", "row": "front" },
            { "cardId": "BAJ-009", "row": "back" },
            { "cardId": "BAJ-015", "row": "back" },
            { "cardId": "BAJ-002", "row": "back" }
          ]
        },
        {
          "id": "ch1_s4",
          "number": "1-4",
          "title": "Le Tour des Assos",
          "speaker": "{ASSO_RANDOM_1}",
          "dialogue": "{ASSO_RANDOM_1} veut absolument te recruter. Tu n'as pas envie, donc ça part en duel !",
          "intro": [
            {
              "speakerId": "random_asso_1",
              "pose": "mec",
              "side": "right",
              "mood": "excited",
              "text": "Hé, donne-moi ton numéro, rejoins notre asso, fais les sélections !"
            },
            {
              "speakerId": "player",
              "text": "Hé, mais j'ai pas envie, j'ai trop la flemme."
            }
          ],
          "outro": [
            {
              "speakerId": "player",
              "text": "C'est bon, je lui ai donné un faux numéro, il va me laisser tranquille."
            }
          ],
          "enemyStatMult": 0.79,
          "xpReward": 35,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-013", "row": "front" },
            { "cardId": "BAJ-008", "row": "front" },
            { "cardId": "BAJ-011", "row": "back" },
            { "cardId": "BAJ-010", "row": "back" },
            { "cardId": "BAJ-014", "row": "back" }
          ]
        },
        {
          "id": "ch1_s5",
          "number": "1-5",
          "title": "Test d'instru · Band'à Joe",
          "speaker": "Le Chigre",
          "dialogue": "Tu retrouves Le Chigre au stand de La Band'à Joe et tu testes ton premier instrument !",
          "intro": [
            {
              "speakerId": "chigre",
              "pose": "left",
              "side": "left",
              "mood": "excited",
              "text": "Hé mec, comme on se retrouve ! Viens tester un instrument, tu vas voir, c'est trop fun."
            },
            {
              "speakerId": "player",
              "text": "Waouh, il y a plein d'instrus, ça a l'air trop bien, j'ai hâte d'essayer."
            }
          ],
          "outro": [
            {
              "speakerId": "player",
              "text": "Waouh, c'était vraiment trop cool !"
            },
            {
              "speakerId": "chigre",
              "pose": "right",
              "side": "left",
              "mood": "excited",
              "text": "On se retrouve mardi à 21h pour la première répèt'."
            }
          ],
          "enemyStatMult": 0.82,
          "xpReward": 45,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-005", "row": "front" },
            { "cardId": "BAJ-009", "row": "front" },
            { "cardId": "BAJ-018", "row": "back" },
            { "cardId": "BAJ-011", "row": "back" },
            { "cardId": "BAJ-015", "row": "back" }
          ]
        },
        {
          "id": "ch1_s6",
          "number": "1-6",
          "title": "Départ pour le WEI",
          "speaker": "Émile ({ASSO_RANDOM_2})",
          "dialogue": "Dans le bus du WEI avec Émile ({ASSO_RANDOM_2}) qui t'explique le Dirac depuis 5 heures…",
          "intro": [
            {
              "speakerId": "random_asso_2",
              "speakerName": "Émile ({ASSO_RANDOM_2})",
              "pose": "mec",
              "side": "right",
              "text": "Tu vois, techniquement le Dirac ce n'est pas vraiment une fonction, c'est une distribution tempérée définie comme la dérivée au sens des distributions de la fonction de Heaviside, dont l'intégrale sur ℝ vaut 1 tout en étant nulle partout sauf en 0…"
            },
            {
              "speakerId": "player",
              "text": "Ça fait 5 heures qu'il parle, il est trop chiant, je pense que je vais le frapper."
            }
          ],
          "outro": [
            {
              "speakerId": "player",
              "text": "Bon c'est bon, il s'est endormi, il est complètement mort là."
            }
          ],
          "enemyStatMult": 0.85,
          "xpReward": 45,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-008", "row": "front" },
            { "cardId": "BAJ-013", "row": "front" },
            { "cardId": "BAJ-010", "row": "back" },
            { "cardId": "BAJ-015", "row": "back" },
            { "cardId": "BAJ-014", "row": "back" }
          ]
        },
        {
          "id": "ch1_s7",
          "number": "1-7",
          "title": "Le WEI : Les Orgas",
          "speaker": "Orga du WEI",
          "dialogue": "Arrivée au WEI : une orga veut te piquer ta paire de lunettes !",
          "intro": [
            {
              "speakerId": "orgas_wei",
              "pose": "default",
              "side": "right",
              "mood": "excited",
              "text": "Donne-moi ta paire de lunettes. Elle irait mieux sur quelqu'un de cool comme moi."
            },
            {
              "speakerId": "player",
              "text": "Mais elle est complètement folle !"
            }
          ],
          "outro": [
            {
              "speakerId": "player",
              "text": "Bon c'est bon, elle m'a lâché la grappe."
            }
          ],
          "enemyStatMult": 0.88,
          "xpReward": 50,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-022", "row": "front" },
            { "cardId": "BAJ-012", "row": "front" },
            { "cardId": "BAJ-013", "row": "back" },
            { "cardId": "BAJ-014", "row": "back" },
            { "cardId": "BAJ-011", "row": "back" }
          ]
        },
        {
          "id": "ch1_s8",
          "number": "1-8",
          "title": "La WEIose",
          "speaker": "La WEIose",
          "dialogue": "Tu attrapes la fameuse WEIose, la maladie du WEI, et elle vient te gâcher la vie !",
          "intro": [
            {
              "speakerId": "weiose",
              "side": "right",
              "mood": "angry",
              "text": "Je vais te gâcher ton intégration."
            },
            {
              "speakerId": "player",
              "text": "Putain, j'ai encore envie de profiter des soirées. C'est trop chiant de tomber malade à ce moment-là."
            }
          ],
          "outro": [
            {
              "speakerId": "player",
              "text": "Bon, on va faire avec."
            }
          ],
          "enemyStatMult": 0.91,
          "xpReward": 55,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-017", "row": "front" },
            { "cardId": "BAJ-012", "row": "front" },
            { "cardId": "BAJ-014", "row": "back" },
            { "cardId": "BAJ-015", "row": "back" },
            { "cardId": "BAJ-010", "row": "back" }
          ]
        },
        {
          "id": "ch1_s9",
          "number": "1-9",
          "title": "Gifneland",
          "speaker": "{ASSO}",
          "dialogue": "À Gifneland, ta famille de parrainage ({ASSO}) veut te faire faire la queue 2 heures !",
          "intro": [
            {
              "speakerId": "player",
              "text": "Bon, c'est le jour de Gifneland, go rejoindre {ASSO} !"
            },
            {
              "speakerId": "faction",
              "pose": "fille",
              "side": "right",
              "mood": "excited",
              "text": "Viens, on attend 2 heures pour faire cette activité nulle à chier qui ne va durer que 2 minutes."
            },
            {
              "speakerId": "player",
              "text": "Bon putain, j'ai envie de me barrer. Il faut que j'essaie de m'échapper."
            }
          ],
          "outro": [
            {
              "speakerId": "faction",
              "pose": "mec",
              "side": "right",
              "text": "Bon, on se voit au dernier Nano."
            }
          ],
          "enemyStatMult": 0.94,
          "xpReward": 60,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-022", "row": "front" },
            { "cardId": "BAJ-008", "row": "front" },
            { "cardId": "BAJ-013", "row": "back" },
            { "cardId": "BAJ-018", "row": "back" },
            { "cardId": "BAJ-011", "row": "back" }
          ]
        },
        {
          "id": "ch1_s10",
          "number": "1-10",
          "title": "Boss : Nano de Fermeture",
          "speaker": "{ASSO}",
          "dialogue": "Nano de fermeture de l'intég' : combat final contre {ASSO} pour ne plus jamais les revoir !",
          "intro": [
            {
              "speakerId": "faction",
              "pose": "mec",
              "side": "right",
              "mood": "excited",
              "text": "Tu vas rejoindre notre asso après ?"
            },
            {
              "speakerId": "player",
              "text": "Ah mais en vrai, j'ai la flemme de rejoindre cette asso."
            }
          ],
          "outro": [
            {
              "speakerId": "player",
              "text": "Putain c'est bon, il m'a lâché la grappe."
            },
            {
              "speakerId": "chigre",
              "pose": "mischievous",
              "side": "left",
              "mood": "excited",
              "text": "Bravo mec, tu as survécu à ton inté ! L'année qui vient ne sera pas aussi chiante, tkt. On se voit à la prochaine répèt' !"
            }
          ],
          "enemyStatMult": 0.98,
          "xpReward": 80,
          "firstClearBoosters": 2,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-022", "row": "front" },
            { "cardId": "BAJ-016", "row": "front" },
            { "cardId": "BAJ-013", "row": "back" },
            { "cardId": "BAJ-018", "row": "back" },
            { "cardId": "BAJ-014", "row": "back" }
          ]
        }
      ]
    },
    {
      "id": "ch2",
      "number": 2,
      "title": "Les Premiers Jours",
      "subtitle": "Amphis, CROUS et vie quotidienne à CentraleSupélec",
      "themeColor": "#6ea8fe",
      "mapBgKey": "histoire_ch2",
      "stages": [
        {
          "id": "ch2_s1",
          "number": "2-1",
          "title": "Premier Réveil 7h00",
          "speaker": "Ton Réveil",
          "dialogue": "7h00 pile. La sonnerie retentit et chaque fibre de ton corps refuse de quitter le lit.",
          "intro": [
            {
              "speakerId": "reveil",
              "side": "right",
              "mood": "angry",
              "text": "Hé, réveille-toi petit enculé, il est 7h du matin !"
            },
            {
              "speakerId": "player",
              "text": "Waouh, il est beaucoup trop tôt pour se réveiller pour aller en cours, c'est quoi cette dinguerie ?"
            },
            {
              "speakerId": "reveil",
              "side": "right",
              "mood": "angry",
              "text": "Allez, faut aller en amphi, bouge ton cul !"
            }
          ],
          "outro": [
            {
              "speakerId": "reveil",
              "side": "right",
              "text": "Oh putain, tu n'étais pas obligé de me casser la gueule…"
            }
          ],
          "enemyStatMult": 1.0,
          "xpReward": 55,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-008", "row": "front" },
            { "cardId": "BAJ-012", "row": "front" },
            { "cardId": "BAJ-015", "row": "back" },
            { "cardId": "BAJ-011", "row": "back" },
            { "cardId": "BAJ-010", "row": "back" }
          ]
        },
        {
          "id": "ch2_s2",
          "number": "2-2",
          "title": "Amphi d'Intégration",
          "speaker": "Virginie Marchal",
          "dialogue": "Premier grand amphi officiel : Virginie Marchal parle depuis 8 heures sans s'arrêter…",
          "intro": [
            {
              "speakerId": "virginie_marchal",
              "side": "right",
              "text": "Blablablablabla…"
            },
            {
              "speakerId": "player",
              "text": "Oh putain, ça fait 8h que je suis là, il faut vraiment que je me barre de cet endroit de con."
            }
          ],
          "outro": [
            {
              "speakerId": "virginie_marchal",
              "side": "right",
              "mood": "excited",
              "text": "Tous les cours sont obligatoires, j'espère vous y voir à tous !"
            }
          ],
          "enemyStatMult": 1.02,
          "xpReward": 55,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-017", "row": "front" },
            { "cardId": "BAJ-012", "row": "front" },
            { "cardId": "BAJ-014", "row": "back" },
            { "cardId": "BAJ-010", "row": "back" },
            { "cardId": "BAJ-015", "row": "back" }
          ]
        },
        {
          "id": "ch2_s3",
          "number": "2-3",
          "title": "L'Amphi est Plein",
          "speaker": "Amphi Plein",
          "dialogue": "Tu arrives dans l'amphi 336 : plus une seule place libre, même par terre !",
          "intro": [
            {
              "speakerId": "player",
              "text": "Oh là là, ça fait 15 minutes que j'essaie de trouver l'amphi 336. J'espère qu'il restera une place."
            },
            {
              "speakerId": "amphi_plein",
              "side": "right",
              "text": "Hé non, il n'y a aucune place de dispo, je suis désolée. Je suis déjà assise par terre. Peut-être que tu peux aller dans le couloir ?"
            }
          ],
          "outro": [
            {
              "speakerId": "player",
              "text": "Bon, je crois que je vais rentrer chez moi, ce sera plus simple."
            }
          ],
          "enemyStatMult": 1.04,
          "xpReward": 60,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-013", "row": "front" },
            { "cardId": "BAJ-008", "row": "front" },
            { "cardId": "BAJ-014", "row": "back" },
            { "cardId": "BAJ-011", "row": "back" },
            { "cardId": "BAJ-015", "row": "back" }
          ]
        },
        {
          "id": "ch2_s4",
          "number": "2-4",
          "title": "Premier Cours de CIP",
          "speaker": "John Cagnol",
          "dialogue": "Tu ouvres la porte du cours de CIP en retard… et John Cagnol te tombe dessus.",
          "intro": [
            {
              "speakerId": "player",
              "text": "Putain, je me suis encore perdu dans Centrale. J'espère que c'est pas grave, j'ai cours de CIP avec Cagnol, il est peut-être gentil."
            },
            {
              "speakerId": "john_cagnol",
              "side": "right",
              "mood": "angry",
              "text": "Hé, pas une minute de retard autorisée dans mon cours, casse-toi petit enfoiré !"
            },
            {
              "speakerId": "player",
              "text": "Waouh, mais il est fou ce mec !"
            }
          ],
          "outro": [
            {
              "speakerId": "player",
              "text": "J'espère que tous les profs ne sont pas comme ça…"
            }
          ],
          "enemyStatMult": 1.05,
          "xpReward": 65,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-016", "row": "front" },
            { "cardId": "BAJ-017", "row": "front" },
            { "cardId": "BAJ-021", "row": "back" },
            { "cardId": "BAJ-014", "row": "back" },
            { "cardId": "BAJ-010", "row": "back" }
          ]
        },
        {
          "id": "ch2_s5",
          "number": "2-5",
          "title": "Le CROUS",
          "speaker": "Le CROUS",
          "dialogue": "6 heures de queue au CROUS pour un repas à 1 euro…",
          "intro": [
            {
              "speakerId": "player",
              "text": "Bon, premier jour au CROUS. Ça fait 6 heures que j'attends dans la file d'attente, j'espère qu'il restera au moins quelque chose à manger. Heureusement que le CROUS est à 1 euro."
            }
          ],
          "outro": [
            {
              "speakerId": "player",
              "text": "Bon, bah j'ai eu trois haricots. Ça valait bel et bien 1 euro."
            }
          ],
          "enemyStatMult": 1.07,
          "xpReward": 65,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-008", "row": "front" },
            { "cardId": "BAJ-013", "row": "front" },
            { "cardId": "BAJ-018", "row": "back" },
            { "cardId": "BAJ-015", "row": "back" },
            { "cardId": "BAJ-011", "row": "back" }
          ]
        },
        {
          "id": "ch2_s6",
          "number": "2-6",
          "title": "Le Cours de Sport",
          "speaker": "Inscription Sport",
          "dialogue": "Tu as oublié le tour des assos sportives : plus aucune place en escalade ni en ping-pong !",
          "intro": [
            {
              "speakerId": "player",
              "text": "Putain, j'ai oublié de faire le tour des assos sportives. J'espère qu'il reste de la place dans un sport bien."
            },
            {
              "speakerId": "sport_cs",
              "side": "right",
              "mood": "excited",
              "text": "Salut, je suis désolée, il n'y a plus de place en escalade ni en ping-pong. Donc tu vas faire cardio-training, tu vas voir c'est super !"
            }
          ],
          "outro": [
            {
              "speakerId": "player",
              "text": "What, mais c'est quoi ça cardio-training ? Est-ce que c'est vraiment un sport ?"
            }
          ],
          "enemyStatMult": 1.09,
          "xpReward": 70,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-016", "row": "front" },
            { "cardId": "BAJ-009", "row": "front" },
            { "cardId": "BAJ-013", "row": "back" },
            { "cardId": "BAJ-018", "row": "back" },
            { "cardId": "BAJ-014", "row": "back" }
          ]
        },
        {
          "id": "ch2_s7",
          "number": "2-7",
          "title": "Le Cours de Langue",
          "speaker": "Prof d'Anglais",
          "dialogue": "Cours d'anglais : tu sens déjà tes paupières se fermer…",
          "intro": [
            {
              "speakerId": "ennui",
              "side": "right",
              "mood": "whisper",
              "text": "Good morning everyone, today we will review irregular verbs for two hours…"
            },
            {
              "speakerId": "player",
              "text": "Waouh, je sens que ce cours va être long…"
            }
          ],
          "outro": [
            {
              "speakerId": "player",
              "text": "Putain, je viens de me réveiller d'1h32 de sieste. J'espère que je n'ai rien raté dans ce cours."
            }
          ],
          "enemyStatMult": 1.11,
          "xpReward": 70,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-017", "row": "front" },
            { "cardId": "BAJ-012", "row": "front" },
            { "cardId": "BAJ-014", "row": "back" },
            { "cardId": "BAJ-015", "row": "back" },
            { "cardId": "BAJ-003", "row": "back" }
          ]
        },
        {
          "id": "ch2_s8",
          "number": "2-8",
          "title": "APP / API",
          "speaker": "Annie Leveil",
          "dialogue": "Annie Leveil t'attend pour le cours le plus important de CentraleSupélec : une tour de chamallows !",
          "intro": [
            {
              "speakerId": "annie_leveil",
              "side": "right",
              "mood": "excited",
              "text": "Coucou ! Aujourd'hui, on va faire une tour de chamallows et jeter un œuf par la fenêtre. Mais attention, c'est vraiment le cours le plus important de CentraleSupélec, donc j'espère que vous n'allez pas le rater !"
            }
          ],
          "outro": [
            {
              "speakerId": "player",
              "text": "J'ai pas compris comment jeter un œuf par la fenêtre allait me transformer en ingénieur. Je me demande bien à quoi sert cette formation."
            }
          ],
          "enemyStatMult": 1.13,
          "xpReward": 75,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-016", "row": "front" },
            { "cardId": "BAJ-017", "row": "front" },
            { "cardId": "BAJ-021", "row": "back" },
            { "cardId": "BAJ-018", "row": "back" },
            { "cardId": "BAJ-014", "row": "back" }
          ]
        },
        {
          "id": "ch2_s9",
          "number": "2-9",
          "title": "L'Admin de CS",
          "speaker": "Aline Faes",
          "dialogue": "Problème d'inscription à CS : tu viens voir Aline Faes en physique… qui te demande un mail.",
          "intro": [
            {
              "speakerId": "player",
              "text": "Putain, il y a eu un problème dans mon inscription à CS, on m'a dit d'aller voir l'admin. J'espère qu'ils sont sympas."
            },
            {
              "speakerId": "admin_cs",
              "side": "right",
              "text": "Bonjour. Envoie-moi un mail pour prendre rendez-vous. Je ne peux pas prendre un rendez-vous avec toi maintenant."
            },
            {
              "speakerId": "player",
              "text": "Mais je ne comprends pas, je suis déjà là en physique avec elle…"
            },
            {
              "speakerId": "admin_cs",
              "side": "right",
              "text": "Normalement, je réponds à ton mail dans les deux semaines qui viennent et tu auras peut-être ton rendez-vous dans deux mois. Donc en vrai, on est plutôt rapides ici."
            }
          ],
          "outro": [
            {
              "speakerId": "player",
              "text": "Je me demande bien si elle paye ses impôts deux ans après, vu comment elle est tout le temps en retard."
            }
          ],
          "enemyStatMult": 1.15,
          "xpReward": 80,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-022", "row": "front" },
            { "cardId": "BAJ-017", "row": "front" },
            { "cardId": "BAJ-021", "row": "back" },
            { "cardId": "BAJ-003", "row": "back" },
            { "cardId": "BAJ-019", "row": "back" }
          ]
        },
        {
          "id": "ch2_s10",
          "number": "2-10",
          "title": "Boss : Soubi",
          "speaker": "Soubi",
          "dialogue": "Tu croises Soubi, le directeur de CentraleSupélec, et tu lui demandes quelle asso choisir !",
          "intro": [
            {
              "speakerId": "soubiran",
              "side": "right",
              "mood": "excited",
              "text": "Salut jeune, c'est le boss de CentraleSupélec !"
            },
            {
              "speakerId": "player",
              "text": "Bonjour monsieur le directeur, je me posais une question sur ma vie associative : je n'arrive pas à trouver quelle asso je vais prendre, vous me conseillez quoi ?"
            },
            {
              "speakerId": "soubiran",
              "side": "right",
              "mood": "excited",
              "text": "Ah mais j'adore La Band'à Joe, c'est vraiment la meilleure asso de CentraleSupélec !"
            }
          ],
          "outro": [
            {
              "speakerId": "chigre",
              "pose": "mischievous",
              "side": "left",
              "text": "Eh mec, t'es complètement fou, faut pas abuser sur la boisson ! Tu crois vraiment que Soubi allait te recommander La Band'à Joe ?"
            },
            {
              "speakerId": "chigre",
              "pose": "right",
              "side": "left",
              "mood": "excited",
              "text": "Eh, viens en répèt', c'est l'heure !"
            }
          ],
          "enemyStatMult": 1.17,
          "xpReward": 100,
          "firstClearBoosters": 2,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-022", "row": "front" },
            { "cardId": "BAJ-016", "row": "front" },
            { "cardId": "BAJ-021", "row": "back" },
            { "cardId": "BAJ-019", "row": "back" },
            { "cardId": "BAJ-020", "row": "back" }
          ]
        }
      ]
    },
    {
      "id": "ch3",
      "number": 3,
      "title": "La Première Répèt'",
      "subtitle": "Mailing list, fausses notes, 3DKR et Faux Chigre",
      "themeColor": "#ff8c42",
      "mapBgKey": "histoire_ch3",
      "stages": [
        {
          "id": "ch3_s1",
          "number": "3-1",
          "title": "Spam Mailing List",
          "speaker": "Outlook",
          "dialogue": "La Band'à Joe t'a inscrit sur une mailing list de l'enfer : 400 mails par heure, tu tentes de te désabonner !",
          "intro": [
            {
              "speakerId": "narrator",
              "text": "[Placeholder] Ta boîte mail explose. Notifications en boucle depuis ton inscription à La Band'à Joe."
            },
            {
              "speakerId": "outlook",
              "side": "right",
              "mood": "angry",
              "text": "[Placeholder] DING ! DING ! DING ! 347 nouveaux messages non lus sur la mailing list ! Bouton « Se désabonner » introuvable !"
            }
          ],
          "outro": [
            {
              "speakerId": "outlook",
              "side": "right",
              "text": "[Placeholder] Règle de filtre créée… tu arrives enfin à lire l'horaire de la première répèt' !"
            }
          ],
          "enemyStatMult": 1.18,
          "xpReward": 80,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-017", "row": "front" },
            { "cardId": "BAJ-012", "row": "front" },
            { "cardId": "BAJ-014", "row": "back" },
            { "cardId": "BAJ-015", "row": "back" },
            { "cardId": "BAJ-010", "row": "back" }
          ]
        },
        {
          "id": "ch3_s2",
          "number": "3-2",
          "title": "Choisir son Instrument",
          "speaker": "Les Pupitres",
          "dialogue": "Trompette, saxo, trombone, souba, percus… chaque pupitre essaie de te convaincre !",
          "intro": [
            {
              "speakerId": "chigre",
              "pose": "left",
              "side": "left",
              "text": "[Placeholder] Bienvenue à ta première répèt' ! Avant toute chose, il faut choisir ton instrument."
            },
            {
              "speakerId": "pupitres",
              "side": "right",
              "mood": "excited",
              "text": "[Placeholder] Prends un saxo ! Non, viens aux trompettes ! Non, les percus c'est la vie !"
            }
          ],
          "outro": [
            {
              "speakerId": "chigre",
              "pose": "right",
              "side": "left",
              "text": "[Placeholder] Très bon choix ! Maintenant… bonne chance pour trouver la salle de musique !"
            }
          ],
          "enemyStatMult": 1.2,
          "xpReward": 80,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-008", "row": "front" },
            { "cardId": "BAJ-009", "row": "front" },
            { "cardId": "BAJ-018", "row": "back" },
            { "cardId": "BAJ-019", "row": "back" },
            { "cardId": "BAJ-011", "row": "back" }
          ]
        },
        {
          "id": "ch3_s3",
          "number": "3-3",
          "title": "Trouver la Salle",
          "speaker": "Le Bâtiment",
          "dialogue": "Un vrai labyrinthe de couloirs et d'escaliers : impossible de trouver la salle de musique !",
          "intro": [
            {
              "speakerId": "narrator",
              "text": "[Placeholder] Tu tournes en rond depuis 25 minutes dans le bâtiment. Tous les couloirs se ressemblent."
            },
            {
              "speakerId": "labyrinthe_salle",
              "side": "right",
              "text": "[Placeholder] Salle introuvable. Escalier bloqué. Essaie encore au sous-sol… ou au troisième étage…"
            }
          ],
          "outro": [
            {
              "speakerId": "narrator",
              "text": "[Placeholder] Tu entends enfin un coup de grosse caisse derrière une porte : tu as trouvé la salle !"
            }
          ],
          "enemyStatMult": 1.22,
          "xpReward": 85,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-016", "row": "front" },
            { "cardId": "BAJ-017", "row": "front" },
            { "cardId": "BAJ-014", "row": "back" },
            { "cardId": "BAJ-013", "row": "back" },
            { "cardId": "BAJ-015", "row": "back" }
          ]
        },
        {
          "id": "ch3_s4",
          "number": "3-4",
          "title": "Avoir un Instrument",
          "speaker": "Un Autre 1A",
          "dialogue": "Il n'y a pas assez d'instruments pour tout le monde : duel avec un autre 1A pour le dernier !",
          "intro": [
            {
              "speakerId": "narrator",
              "text": "[Placeholder] L'armoire à instruments est presque vide. Il n'en reste plus qu'un seul."
            },
            {
              "speakerId": "autre_1a",
              "side": "right",
              "mood": "angry",
              "text": "[Placeholder] Hé, je l'ai vu en premier ! Lâche cet étui, c'est moi qui joue ce soir !"
            }
          ],
          "outro": [
            {
              "speakerId": "autre_1a",
              "side": "right",
              "text": "[Placeholder] Okay, tu le mérites… je vais voir s'il reste un triangle au fond du placard."
            }
          ],
          "enemyStatMult": 1.24,
          "xpReward": 85,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-008", "row": "front" },
            { "cardId": "BAJ-013", "row": "front" },
            { "cardId": "BAJ-018", "row": "back" },
            { "cardId": "BAJ-011", "row": "back" },
            { "cardId": "BAJ-020", "row": "back" }
          ]
        },
        {
          "id": "ch3_s5",
          "number": "3-5",
          "title": "Apprendre le Morceau",
          "speaker": "La Partition",
          "dialogue": "Tu n'as jamais joué de musique de ta vie et les notes te semblent être des hiéroglyphes…",
          "intro": [
            {
              "speakerId": "narrator",
              "text": "[Placeholder] On te tend une partition couverte de dièses, de bémols et de doubles-croches."
            },
            {
              "speakerId": "partition",
              "side": "right",
              "mood": "excited",
              "text": "[Placeholder] Tempo 160 ! Contre-temps ! Sol dièse ! Tu n'as jamais fait de solfège ? Dommage !"
            }
          ],
          "outro": [
            {
              "speakerId": "partition",
              "side": "right",
              "text": "[Placeholder] Incroyable… tu arrives à sortir trois notes d'affilée presque justes !"
            }
          ],
          "enemyStatMult": 1.26,
          "xpReward": 90,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-016", "row": "front" },
            { "cardId": "BAJ-009", "row": "front" },
            { "cardId": "BAJ-021", "row": "back" },
            { "cardId": "BAJ-018", "row": "back" },
            { "cardId": "BAJ-019", "row": "back" }
          ]
        },
        {
          "id": "ch3_s6",
          "number": "3-6",
          "title": "La Répèt' Générale",
          "speaker": "La Cacophonie",
          "dialogue": "Tout le monde joue ensemble… et c'est un carnage sonore total !",
          "intro": [
            {
              "speakerId": "narrator",
              "text": "[Placeholder] Le chef lance le décompte. Tout le monde attaque en même temps, mais pas sur le même morceau."
            },
            {
              "speakerId": "cacophonie",
              "side": "right",
              "mood": "angry",
              "text": "[Placeholder] POUET ! BWA-CRAC ! BOUM ! Personne n'est en rythme et ça pique les oreilles !"
            }
          ],
          "outro": [
            {
              "speakerId": "chigre",
              "pose": "mischievous",
              "side": "left",
              "text": "[Placeholder] Bon, c'était catastrophique… mais c'est l'heure d'aller au 3DKR pour l'apéro !"
            }
          ],
          "enemyStatMult": 1.28,
          "xpReward": 95,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-008", "row": "front" },
            { "cardId": "BAJ-016", "row": "front" },
            { "cardId": "BAJ-019", "row": "back" },
            { "cardId": "BAJ-020", "row": "back" },
            { "cardId": "BAJ-003", "row": "back" }
          ]
        },
        {
          "id": "ch3_s7",
          "number": "3-7",
          "title": "Apéro au 3DKR",
          "speaker": "Le 3DKR",
          "dialogue": "Direction le 3DKR pour la traditionnelle soirée d'après-répèt' !",
          "intro": [
            {
              "speakerId": "narrator",
              "text": "[Placeholder] La coloc du 3DKR est déjà pleine à craquer. L'apéro d'après-répèt' bat son plein."
            },
            {
              "speakerId": "apero_3dkr",
              "side": "right",
              "mood": "excited",
              "text": "[Placeholder] Bienvenue au 3DKR ! Tu veux une place sur le canapé ? Il va falloir la gagner !"
            }
          ],
          "outro": [
            {
              "speakerId": "apero_3dkr",
              "side": "right",
              "text": "[Placeholder] Santé ! Le son monte d'un cran : place au turn-up !"
            }
          ],
          "enemyStatMult": 1.3,
          "xpReward": 100,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-022", "row": "front" },
            { "cardId": "BAJ-008", "row": "front" },
            { "cardId": "BAJ-019", "row": "back" },
            { "cardId": "BAJ-018", "row": "back" },
            { "cardId": "BAJ-015", "row": "back" }
          ]
        },
        {
          "id": "ch3_s8",
          "number": "3-8",
          "title": "Le Turn-Up",
          "speaker": "La Piste de Danse",
          "dialogue": "C'est la grosse fête au 3DKR, tout le monde danse à fond !",
          "intro": [
            {
              "speakerId": "narrator",
              "text": "[Placeholder] Le salon du 3DKR s'est transformé en boîte de nuit improvisée."
            },
            {
              "speakerId": "turnup",
              "side": "right",
              "mood": "excited",
              "text": "[Placeholder] ALLEZ ! Tout le monde au milieu du cercle ! Montre tes meilleurs pas de danse !"
            }
          ],
          "outro": [
            {
              "speakerId": "turnup",
              "side": "right",
              "text": "[Placeholder] Quelle énergie ! Tu poses ton verre cinq secondes… mauvaise idée, quelqu'un s'approche."
            }
          ],
          "enemyStatMult": 1.32,
          "xpReward": 105,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-004", "row": "front" },
            { "cardId": "BAJ-016", "row": "front" },
            { "cardId": "BAJ-019", "row": "back" },
            { "cardId": "BAJ-020", "row": "back" },
            { "cardId": "BAJ-018", "row": "back" }
          ]
        },
        {
          "id": "ch3_s9",
          "number": "3-9",
          "title": "Le Tunnel d'un Vieux",
          "speaker": "Vieux de la Banda",
          "dialogue": "Un vieux de la Band'à Joe te coince dans un coin pour un monologue interminable dont tu t'en fous !",
          "intro": [
            {
              "speakerId": "vieux_banda",
              "side": "right",
              "text": "[Placeholder] Ah tu sais, à mon époque en 2019, pendant la tournée de printemps, on avait un souba qui… attends ne pars pas, j'ai pas fini !"
            },
            {
              "speakerId": "narrator",
              "text": "[Placeholder] Ça fait 40 minutes. Tu cherches désespérément une porte de sortie."
            }
          ],
          "outro": [
            {
              "speakerId": "vieux_banda",
              "side": "right",
              "text": "[Placeholder] Hé mais où tu vas ?! Je ne t'ai même pas raconté l'anecdote du trombone de 2018 !"
            }
          ],
          "enemyStatMult": 1.34,
          "xpReward": 115,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-004", "row": "front" },
            { "cardId": "BAJ-022", "row": "front" },
            { "cardId": "BAJ-021", "row": "back" },
            { "cardId": "BAJ-019", "row": "back" },
            { "cardId": "BAJ-003", "row": "back" }
          ]
        },
        {
          "id": "ch3_s10",
          "number": "3-10",
          "title": "Boss : Le Blackout",
          "speaker": "Faux Chigre",
          "dialogue": "Tu as trop bu et tu n'arrives plus à retrouver ta chambre… un Faux Chigre surgit pour t'embrouiller !",
          "intro": [
            {
              "speakerId": "narrator",
              "text": "[Placeholder] 3h42 du matin. Tu titubes sur le chemin du retour. Le campus tourne dans tous les sens."
            },
            {
              "speakerId": "faux_chigre",
              "pose": "p4",
              "side": "right",
              "mood": "angry",
              "text": "[Placeholder] Hahaha ! C'est moi, le « vrai » Chigre ! Suis-moi dans le mauvais bâtiment, je connais un raccourci !"
            },
            {
              "speakerId": "chigre",
              "pose": "left",
              "side": "left",
              "mood": "excited",
              "text": "[Placeholder] Ne l'écoute pas ! C'est un Faux Chigre, un faux prophète de la religion de la Band'à Joe ! Renvoie-le d'où il vient !"
            }
          ],
          "outro": [
            {
              "speakerId": "faux_chigre",
              "pose": "p4",
              "side": "right",
              "text": "[Placeholder] Argh… démasqué ! Les autres Faux Chigres auront leur revanche…"
            },
            {
              "speakerId": "chigre",
              "pose": "mischievous",
              "side": "left",
              "mood": "excited",
              "text": "[Placeholder] Bien joué ! Tu as survécu à ta première répèt' et décroché la carte Exclusive 👑 La Band'à Joe ! File dormir maintenant !"
            }
          ],
          "enemyStatMult": 1.36,
          "xpReward": 140,
          "firstClearBoosters": 2,
          "exclusiveCardId": "BAJ-007",
          "enemySlots": [
            { "cardId": "BAJ-005", "row": "front" },
            { "cardId": "BAJ-004", "row": "front" },
            { "cardId": "BAJ-007", "row": "back" },
            { "cardId": "BAJ-019", "row": "back" },
            { "cardId": "BAJ-020", "row": "back" }
          ]
        }
      ]
    }
  ]
};
