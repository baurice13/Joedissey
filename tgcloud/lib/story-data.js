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
              "pose": "fille",
              "side": "right",
              "mood": "excited",
              "text": "[Placeholder] Bienvenue chez {ASSO} ! Avant de te faire visiter le campus, petit combat d'intégration pour briser la glace !"
            }
          ],
          "outro": [
            {
              "speakerId": "faction",
              "pose": "mec",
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
              "pose": "mec",
              "side": "right",
              "mood": "excited",
              "text": "[Placeholder] Bonsoir tout le monde ! Avant le film, on vous a préparé 45 minutes de blagues pas drôles !"
            },
            {
              "speakerId": "hyris",
              "pose": "fille",
              "side": "left",
              "text": "[Placeholder] Et on a encore 30 autres jeux de mots en stock !"
            }
          ],
          "outro": [
            {
              "speakerId": "hyris",
              "pose": "fille",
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
              "pose": "mec",
              "side": "right",
              "mood": "excited",
              "text": "[Placeholder] SIGNE CHEZ {ASSO_RANDOM_1} ! Allez, viens, tu vas adorer ! Tu ne pars pas sans t'inscrire !"
            }
          ],
          "outro": [
            {
              "speakerId": "random_asso_1",
              "pose": "fille",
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
              "pose": "fille",
              "side": "right",
              "mood": "excited",
              "text": "[Placeholder] Hé ! T'es dans le bus de {ASSO_RANDOM_2} ! Allez cul sec, on descend pas tant que t'as pas bu !"
            }
          ],
          "outro": [
            {
              "speakerId": "random_asso_2",
              "pose": "mec",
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
              "pose": "fille",
              "side": "right",
              "mood": "excited",
              "text": "[Placeholder] HÉÉÉ ! C'est ta famille {ASSO} ! Viens faire nos 12 actis obligatoires tout de suite !"
            }
          ],
          "outro": [
            {
              "speakerId": "faction",
              "pose": "mec",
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
              "pose": "mec",
              "side": "right",
              "mood": "angry",
              "text": "[Placeholder] Tu croyais te débarrasser de {ASSO} aussi facilement ? Ultime duel de parrainage !"
            }
          ],
          "outro": [
            {
              "speakerId": "faction",
              "pose": "fille",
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
      "title": "Les Premiers Jours",
      "subtitle": "Amphis, CROUS et vie quotidienne à CentraleSupélec",
      "themeColor": "#6ea8fe",
      "mapBgKey": "histoire_ch2",
      "stages": [
        {
          "id": "ch2_s1",
          "number": "2-1",
          "title": "Amphi d'Intégration",
          "speaker": "Virginie Marchal",
          "dialogue": "Premier grand amphi officiel : Virginie Marchal enchaîne les consignes sans jamais s'arrêter…",
          "intro": [
            {
              "speakerId": "narrator",
              "text": "[Placeholder] Grand amphi de rentrée à CentraleSupélec. Tout le monde essaie de rester concentré."
            },
            {
              "speakerId": "virginie_marchal",
              "side": "right",
              "mood": "excited",
              "text": "[Placeholder] Bonjour à tous ! Asseyez-vous bien droits, sortez de quoi noter, j'ai 140 slides de règlement intérieur à lire mot pour mot !"
            }
          ],
          "outro": [
            {
              "speakerId": "virginie_marchal",
              "side": "right",
              "text": "[Placeholder] Bien, la séance est levée ! Rendez-vous demain matin très tôt !"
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
          "title": "Premier Réveil 7h00",
          "speaker": "Ton Réveil",
          "dialogue": "7h00 pile. La sonnerie retentit et chaque fibre de ton corps refuse de quitter le lit.",
          "intro": [
            {
              "speakerId": "narrator",
              "text": "[Placeholder] Il fait encore nuit dehors. Il est 7h00 du matin."
            },
            {
              "speakerId": "reveil",
              "side": "right",
              "mood": "angry",
              "text": "[Placeholder] BIP ! BIP ! BIP ! C'est l'heure ! Lève-toi ou tu vas rater ton premier cours !"
            }
          ],
          "outro": [
            {
              "speakerId": "reveil",
              "side": "right",
              "text": "[Placeholder] *Clic*… Okay, tu es debout. File vite à l'amphi !"
            }
          ],
          "enemyStatMult": 1.02,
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
          "id": "ch2_s3",
          "number": "2-3",
          "title": "L'Amphi est Plein",
          "speaker": "Amphi Plein",
          "dialogue": "Tu arrives dans l'amphi : plus une seule place libre, il faut négocier un siège !",
          "intro": [
            {
              "speakerId": "narrator",
              "text": "[Placeholder] Toutes les rangées sont pleines à craquer. Des sacs posés sur les rares chaises vides."
            },
            {
              "speakerId": "amphi_plein",
              "side": "right",
              "text": "[Placeholder] Désolé, cette place est prise… celle-là aussi… et celle du fond c'est pour un pote qui arrive dans 20 minutes !"
            }
          ],
          "outro": [
            {
              "speakerId": "amphi_plein",
              "side": "right",
              "text": "[Placeholder] Bon d'accord, on se décale un peu, tu peux t'asseoir là !"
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
          "dialogue": "Tu ouvres la porte du cours de CIP en retard… et John Cagnol te fixe depuis l'estrade.",
          "intro": [
            {
              "speakerId": "narrator",
              "text": "[Placeholder] La porte de la salle grince. Tout le monde se retourne vers toi."
            },
            {
              "speakerId": "john_cagnol",
              "side": "right",
              "mood": "angry",
              "text": "[Placeholder] Ah ! Quelle bonne surprise ! On arrive en retard au tout premier cours de CIP ? Expliquez-moi ça !"
            }
          ],
          "outro": [
            {
              "speakerId": "john_cagnol",
              "side": "right",
              "text": "[Placeholder] Très bien, asseyez-vous… mais la prochaine fois, soyez à l'heure !"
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
          "speaker": "File du CROUS",
          "dialogue": "12h15 au CROUS : une file interminable pour attraper le dernier plat chaud !",
          "intro": [
            {
              "speakerId": "narrator",
              "text": "[Placeholder] Midi pile. Le CROUS est pris d'assaut, les plateaux s'entrechoquent."
            },
            {
              "speakerId": "crous",
              "side": "right",
              "mood": "excited",
              "text": "[Placeholder] Il ne reste presque plus de frites ! Avancez, badgez votre carte Izly, pas le temps de réfléchir !"
            }
          ],
          "outro": [
            {
              "speakerId": "crous",
              "side": "right",
              "text": "[Placeholder] Et voilà ton plateau ! Bon appétit !"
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
          "dialogue": "Ouverture des inscriptions au sport : tout le monde se rue sur les mêmes créneaux !",
          "intro": [
            {
              "speakerId": "narrator",
              "text": "[Placeholder] Il faut choisir son sport pour le semestre avant que les créneaux soient complets."
            },
            {
              "speakerId": "sport_cs",
              "side": "right",
              "mood": "excited",
              "text": "[Placeholder] Escalade complet ! Foot complet ! Il ne reste plus que natation à 7h30… sauf si tu prouves ta motivation !"
            }
          ],
          "outro": [
            {
              "speakerId": "sport_cs",
              "side": "right",
              "text": "[Placeholder] C'est bon, on te garde une place dans le sport de ton choix !"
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
          "speaker": "L'Ennui",
          "dialogue": "L'horloge n'avance plus d'une seconde… tu luttes de toutes tes forces contre l'ennui !",
          "intro": [
            {
              "speakerId": "narrator",
              "text": "[Placeholder] Salle de langue, 16h30. Tu regardes l'heure : seulement 4 minutes se sont écoulées."
            },
            {
              "speakerId": "ennui",
              "side": "right",
              "mood": "whisper",
              "text": "[Placeholder] Zzz… Pourquoi écouter quand tu pourrais fixer le plafond pendant deux heures… ?"
            }
          ],
          "outro": [
            {
              "speakerId": "ennui",
              "side": "right",
              "text": "[Placeholder] *DRING !* La sonnerie te sauve ! Tu as réussi à rester éveillé !"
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
          "dialogue": "Séance d'APP/API qui s'éternise… et Annie Leveil ne te laisse rien passer !",
          "intro": [
            {
              "speakerId": "narrator",
              "text": "[Placeholder] Projet APP/API. Des consignes floues, des rendus à n'en plus finir."
            },
            {
              "speakerId": "annie_leveil",
              "side": "right",
              "mood": "angry",
              "text": "[Placeholder] Ce n'est pas du tout le format attendu ! Recommencez tout votre dossier et remplissez aussi la grille d'auto-évaluation !"
            }
          ],
          "outro": [
            {
              "speakerId": "annie_leveil",
              "side": "right",
              "text": "[Placeholder] Hm… ce sera suffisant pour cette semaine. Passez à la suite."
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
          "dialogue": "Une simple démarche administrative se transforme en parcours du combattant !",
          "intro": [
            {
              "speakerId": "narrator",
              "text": "[Placeholder] Couloir de l'administration. Tu as juste besoin d'un tampon sur un papier."
            },
            {
              "speakerId": "admin_cs",
              "side": "right",
              "text": "[Placeholder] Ah non, pour ce formulaire il fallait venir mardi entre 10h15 et 10h30, avec le tampon du bâtiment d'en face !"
            }
          ],
          "outro": [
            {
              "speakerId": "admin_cs",
              "side": "right",
              "text": "[Placeholder] *TAMPON !* Bon… dossier validé. Mais si vous avez une réclamation, voyez avec la direction !"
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
          "title": "Boss : Soubiran",
          "speaker": "Soubiran",
          "dialogue": "Tu croises Romain Soubiran, le directeur de CentraleSupélec ! Grand entretien final du Chapitre 2.",
          "intro": [
            {
              "speakerId": "narrator",
              "text": "[Placeholder] Dans le hall d'Eiffel, une aura impressionnante : c'est le directeur de l'école en personne."
            },
            {
              "speakerId": "soubiran",
              "side": "right",
              "mood": "excited",
              "text": "[Placeholder] Bonjour ! Alors, comment se passent vos premiers jours à CentraleSupélec ? Montrez-moi l'excellence de votre équipe !"
            }
          ],
          "outro": [
            {
              "speakerId": "soubiran",
              "side": "right",
              "text": "[Placeholder] Remarquable ! Vous avez brillamment survécu à vos premiers jours sur le plateau !"
            },
            {
              "speakerId": "chigre",
              "pose": "mischievous",
              "side": "left",
              "mood": "excited",
              "text": "[Placeholder] Bravo ! Maintenant que les cours sont apprivoisés… direction le Local Fanfare !"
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
