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
              "speakerId": "pcs",
              "side": "left",
              "mood": "excited",
              "text": "[Placeholder] Le Choixpeau du PCS a tranché ! Ta famille de parrainage pour l'intégration sera… {ASSO} !"
            },
            {
              "speakerId": "faction",
              "side": "right",
              "mood": "excited",
              "text": "[Placeholder] Bienvenue chez {ASSO} ! Avant de te faire visiter le campus, petit combat d'intégration pour briser la glace !"
            }
          ],
          "outro": [
            {
              "speakerId": "faction",
              "side": "right",
              "text": "[Placeholder] Bien joué ! Maintenant file au DT de Hyris, ils ont préparé une projection."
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
              "speakerId": "narrator",
              "text": "[Placeholder] Amphi plein à craquer pour la projection de Hyris, l'asso cinéma de CentraleSupélec."
            },
            {
              "speakerId": "hyris",
              "side": "right",
              "mood": "excited",
              "text": "[Placeholder] Bonsoir tout le monde ! Avant le film, on vous a préparé 45 minutes de blagues pas drôles !"
            },
            {
              "speakerId": "narrator",
              "text": "[Placeholder] C'est trop. Il faut les arrêter tout de suite."
            }
          ],
          "outro": [
            {
              "speakerId": "hyris",
              "side": "right",
              "text": "[Placeholder] Aïe… okay, on coupe le micro et on lance le générique !"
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
              "speakerId": "narrator",
              "text": "[Placeholder] Premier Nano de l'année. Musique forte, gobelets qui collent par terre."
            },
            {
              "speakerId": "mec_bourre",
              "side": "right",
              "mood": "angry",
              "text": "[Placeholder] Hééé toi là ! Viens on fait un concours… hic… je te lâche pas tant qu'on se bat pas !"
            }
          ],
          "outro": [
            {
              "speakerId": "mec_bourre",
              "side": "right",
              "text": "[Placeholder] Oulah… ça tourne… je vais aller boire de l'eau…"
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
              "speakerId": "narrator",
              "text": "[Placeholder] C'est le Tour des Assos. Les stands t'encerclent de tous les côtés."
            },
            {
              "speakerId": "random_asso_1",
              "side": "right",
              "mood": "excited",
              "text": "[Placeholder] SIGNE CHEZ {ASSO_RANDOM_1} ! Allez, viens, tu vas adorer ! Tu ne pars pas sans t'inscrire !"
            }
          ],
          "outro": [
            {
              "speakerId": "random_asso_1",
              "side": "right",
              "text": "[Placeholder] Bon d'accord, on te laisse passer… mais réfléchis-y !"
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
              "text": "[Placeholder] Tiens donc ! On se retrouve enfin ! Bienvenue au test d'instrument de La Band'à Joe !"
            },
            {
              "speakerId": "chigre",
              "pose": "mischievous",
              "side": "left",
              "text": "[Placeholder] T'as envie de nous rejoindre ? Prends un cuivre et montre-moi ce que tu vaux dans un petit duel musical !"
            }
          ],
          "outro": [
            {
              "speakerId": "chigre",
              "pose": "right",
              "side": "left",
              "mood": "excited",
              "text": "[Placeholder] Pas mal du tout ! Tu as le groove de La Band'à Joe. On se revoit très vite après le WEI !"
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
          "speaker": "{ASSO_RANDOM_2}",
          "dialogue": "Dans le bus du WEI avec {ASSO_RANDOM_2} : ils veulent absolument te faire boire !",
          "intro": [
            {
              "speakerId": "narrator",
              "text": "[Placeholder] Parking des bus, départ pour le Week-End d'Intégration. L'ambiance chauffe déjà à l'arrière."
            },
            {
              "speakerId": "random_asso_2",
              "side": "right",
              "mood": "excited",
              "text": "[Placeholder] Hé ! T'es dans le bus de {ASSO_RANDOM_2} ! Allez cul sec, on descend pas tant que t'as pas bu !"
            }
          ],
          "outro": [
            {
              "speakerId": "random_asso_2",
              "side": "right",
              "text": "[Placeholder] Okay okay, on te laisse tranquille pour la fin du trajet !"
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
          "speaker": "Orgas du WEI",
          "dialogue": "Arrivée au WEI : les étudiants qui organisent le week-end sont beaucoup trop relous !",
          "intro": [
            {
              "speakerId": "narrator",
              "text": "[Placeholder] Arrivée sur le site du WEI. Des gilets fluo et des mégaphones partout."
            },
            {
              "speakerId": "orgas_wei",
              "side": "right",
              "mood": "angry",
              "text": "[Placeholder] TOUT LE MONDE EN RANG ! Interdit de bouger sans notre autorisation ! On recommence l'appel depuis le début !"
            }
          ],
          "outro": [
            {
              "speakerId": "orgas_wei",
              "side": "right",
              "text": "[Placeholder] Bon… filez profiter du WEI, on pose le mégaphone cinq minutes…"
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
              "speakerId": "narrator",
              "text": "[Placeholder] Retour du WEI. Gorge en feu, nez qui coule, voix cassée… c'est la légendaire WEIose."
            },
            {
              "speakerId": "weiose",
              "side": "right",
              "mood": "angry",
              "text": "[Placeholder] *KOF KOF* Personne n'échappe à la WEIose ! Tu vas rester cloué au lit toute la semaine !"
            }
          ],
          "outro": [
            {
              "speakerId": "weiose",
              "side": "right",
              "text": "[Placeholder] Nooon… ton système immunitaire est trop fort… je bats en retraite !"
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
          "dialogue": "À Gifneland, ta famille de parrainage ({ASSO}) revient te forcer à faire des actis !",
          "intro": [
            {
              "speakerId": "narrator",
              "text": "[Placeholder] Journée Gifneland sur le campus. Tu pensais souffler un peu… erreur."
            },
            {
              "speakerId": "faction",
              "side": "right",
              "mood": "excited",
              "text": "[Placeholder] HÉÉÉ ! C'est ta famille {ASSO} ! Viens faire nos 12 actis obligatoires tout de suite !"
            }
          ],
          "outro": [
            {
              "speakerId": "faction",
              "side": "right",
              "text": "[Placeholder] Tu t'échappes pour l'instant… mais on se retrouve ce soir au Nano de fermeture !"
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
              "speakerId": "narrator",
              "text": "[Placeholder] Dernière soirée de l'intégration : le grand Nano de Fermeture."
            },
            {
              "speakerId": "faction",
              "side": "right",
              "mood": "angry",
              "text": "[Placeholder] Tu croyais te débarrasser de {ASSO} aussi facilement ? Ultime duel de parrainage !"
            }
          ],
          "outro": [
            {
              "speakerId": "faction",
              "side": "right",
              "text": "[Placeholder] Okay… tu es libre ! L'intégration est officiellement terminée !"
            },
            {
              "speakerId": "chigre",
              "pose": "mischievous",
              "side": "left",
              "mood": "excited",
              "text": "[Placeholder] Bravo ! Intégration bouclée ! Maintenant… place aux premiers cours !"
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
      "title": "Les Premiers Cours",
      "subtitle": "Amphis matinaux et tableaux noirs",
      "themeColor": "#6ea8fe",
      "mapBgKey": "histoire_ch2",
      "stages": [
        {
          "id": "ch2_s1",
          "number": "2-1",
          "title": "Amphi Eiffel 8h15",
          "speaker": "Amphi Eiffel 8h15",
          "dialogue": "Le café de la machine est tiède et ton énergie fond à vue d'œil...",
          "intro": [
            {
              "speakerId": "narrator",
              "text": "Lundi matin, 8h14. Il pleut sur Saclay. Le café de la machine est tiède."
            },
            {
              "speakerId": "chigre",
              "pose": "left",
              "side": "left",
              "mood": "whisper",
              "text": "Pssst… réveille-toi ! L'Amphi Eiffel est déjà plein et tout le monde s'endort sur son clavier."
            },
            {
              "speakerId": "amphi",
              "side": "right",
              "text": "Bienvenue en Amphi Eiffel 8h15… Tes paupières sont lourdes, ton énergie fond à vue d'œil…"
            }
          ],
          "outro": [
            {
              "speakerId": "chigre",
              "pose": "right",
              "side": "left",
              "text": "Ouf, on a survécu aux 2 heures d'amphi ! Et écoute… on dirait des cuivres dans le couloir d'à côté !"
            }
          ],
          "enemyStatMult": 1.0,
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
          "id": "ch2_s2",
          "number": "2-2",
          "title": "TD de Cuivres",
          "speaker": "Trombone à Coulisse",
          "dialogue": "Entre deux équations, on révise les glissandos dans les couloirs de Bouygues !",
          "intro": [
            {
              "speakerId": "trombone",
              "side": "right",
              "mood": "excited",
              "text": "BWA-WAAA ! Entre deux équations, on révise les glissandos dans les couloirs de Bouygues !"
            },
            {
              "speakerId": "chigre",
              "pose": "right",
              "side": "left",
              "text": "Un trombone en plein couloir de TD ?! Voilà enfin des gens sérieux !"
            }
          ],
          "outro": [
            {
              "speakerId": "trombone",
              "side": "right",
              "text": "Super groove ! On répète au Local Fanfare… mais chut, v'là le Prof d'Analyse qui arrive !"
            }
          ],
          "enemyStatMult": 1.04,
          "xpReward": 65,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-009", "row": "front" },
            { "cardId": "BAJ-013", "row": "front" },
            { "cardId": "BAJ-018", "row": "back" },
            { "cardId": "BAJ-014", "row": "back" },
            { "cardId": "BAJ-011", "row": "back" }
          ]
        },
        {
          "id": "ch2_s3",
          "number": "2-3",
          "title": "Boss : Prof d'Analyse",
          "speaker": "Prof d'Analyse",
          "dialogue": "Montrez-moi que votre stratégie converge. Attention, je purge tous les buffs !",
          "intro": [
            {
              "speakerId": "prof_analyse",
              "side": "right",
              "mood": "angry",
              "text": "Silence dans les couloirs ! Puisque vous avez tant d'énergie, au tableau : interro surprise !"
            },
            {
              "speakerId": "chigre",
              "pose": "left",
              "side": "left",
              "text": "Aïe… c'est le Prof d'Analyse ! Méfie-toi, son équipe adore purger les bonus."
            }
          ],
          "outro": [
            {
              "speakerId": "prof_analyse",
              "side": "right",
              "text": "Hm… Démonstration élégante. C'est validé ! Vous pouvez descendre au sous-sol."
            },
            {
              "speakerId": "chigre",
              "pose": "mischievous",
              "side": "left",
              "mood": "excited",
              "text": "Partiel en poche ! Direction le Local Fanfare : il est temps de rejoindre La Band'à Joe !"
            }
          ],
          "enemyStatMult": 1.08,
          "xpReward": 80,
          "firstClearBoosters": 2,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-016", "row": "front" },
            { "cardId": "BAJ-017", "row": "front" },
            { "cardId": "BAJ-021", "row": "back" },
            { "cardId": "BAJ-003", "row": "back" },
            { "cardId": "BAJ-014", "row": "back" }
          ]
        }
      ]
    },
    {
      "id": "ch3",
      "number": 3,
      "title": "La Première Répèt'",
      "subtitle": "Rencontre avec La Band'à Joe, Babaj et Le Chigre",
      "themeColor": "#ff8c42",
      "mapBgKey": "histoire_ch3",
      "stages": [
        {
          "id": "ch3_s1",
          "number": "3-1",
          "title": "Le Local Fanfare",
          "speaker": "Chef de Fanfare",
          "dialogue": "Descends au local ! Ici ça sent l'huile de piston et les riffs jaunes et noirs.",
          "intro": [
            {
              "speakerId": "narrator",
              "text": "Sous-sol du campus. Derrière une porte couverte de stickers jaunes et noirs résonne un riff de cuivres."
            },
            {
              "speakerId": "chef_fanfare",
              "side": "right",
              "mood": "excited",
              "text": "Descends au local ! Ici ça sent l'huile de piston, la bonne humeur et les riffs jaunes et noirs !"
            }
          ],
          "outro": [
            {
              "speakerId": "chef_fanfare",
              "side": "right",
              "text": "Bravo, t'as le feu sacré ! Maintenant, place aux deux mascottes…"
            }
          ],
          "enemyStatMult": 1.12,
          "xpReward": 80,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-016", "row": "front" },
            { "cardId": "BAJ-008", "row": "front" },
            { "cardId": "BAJ-019", "row": "back" },
            { "cardId": "BAJ-020", "row": "back" },
            { "cardId": "BAJ-015", "row": "back" }
          ]
        },
        {
          "id": "ch3_s2",
          "number": "3-2",
          "title": "Les Mascottes Débarquent",
          "speaker": "Le Chigre & Babaj",
          "dialogue": "Babaj te protège… mais Le Chigre te fixe avec son regard vide. Tiens bon !",
          "intro": [
            {
              "speakerId": "babaj",
              "side": "right",
              "text": "Salut l'ami ! Moi c'est Babaj. On m'a dit que tu voulais rejoindre la répèt' ?"
            },
            {
              "speakerId": "chigre",
              "pose": "mischievous",
              "side": "left",
              "mood": "excited",
              "text": "Pour ce combat, je passe de l'autre côté avec Babaj ! Voyons si tu as retenu mes conseils…"
            }
          ],
          "outro": [
            {
              "speakerId": "babaj",
              "side": "right",
              "mood": "excited",
              "text": "Impressionnant ! Tu es prêt pour le grand final."
            }
          ],
          "enemyStatMult": 1.18,
          "xpReward": 95,
          "firstClearBoosters": 1,
          "exclusiveCardId": null,
          "enemySlots": [
            { "cardId": "BAJ-004", "row": "front" },
            { "cardId": "BAJ-005", "row": "front" },
            { "cardId": "BAJ-003", "row": "back" },
            { "cardId": "BAJ-018", "row": "back" },
            { "cardId": "BAJ-019", "row": "back" }
          ]
        },
        {
          "id": "ch3_s3",
          "number": "3-3",
          "title": "Boss Final : La Band'à Joe",
          "speaker": "La Band'à Joe",
          "dialogue": "Toute la fanfare est réunie ! Bats-nous pour décrocher la carte Exclusive 👑 La Band'à Joe !",
          "intro": [
            {
              "speakerId": "bandajoe",
              "side": "right",
              "mood": "excited",
              "text": "Toute la fanfare est réunie pour le morceau final ! Trompettes, saxos, soubas, percussions…"
            },
            {
              "speakerId": "chigre",
              "pose": "left",
              "side": "left",
              "mood": "excited",
              "text": "Si tu remportes ce duel, tu décroches la carte Exclusive 👑 La Band'à Joe !"
            }
          ],
          "outro": [
            {
              "speakerId": "bandajoe",
              "side": "right",
              "mood": "excited",
              "text": "OUAAAIS ! Bienvenue officiellement dans La Band'à Joe !"
            },
            {
              "speakerId": "chigre",
              "pose": "mischievous",
              "side": "left",
              "text": "Et ce n'est que le début de ta Joedissey !"
            }
          ],
          "enemyStatMult": 1.24,
          "xpReward": 130,
          "firstClearBoosters": 2,
          "exclusiveCardId": "BAJ-007",
          "enemySlots": [
            { "cardId": "BAJ-004", "row": "front" },
            { "cardId": "BAJ-005", "row": "front" },
            { "cardId": "BAJ-007", "row": "back" },
            { "cardId": "BAJ-019", "row": "back" },
            { "cardId": "BAJ-020", "row": "back" }
          ]
        }
      ]
    }
  ]
};
