// Housewife Stock Exchange (HWSE): markets (franchises) and casts.
// ipo: "YYYY-MM-DD" marks a market that has not premiered yet (shown as an upcoming IPO).
// Each wife's stock symbol is her short-id in capitals, e.g. "sai" trades as $SAI.
// To change a cast, edit the list here (on GitHub: open this file, click the pencil, edit, Commit changes).
// Each cast member is ["short-id", "Full Name"]; add 1 at the end for a Friend, e.g. ["robyn", "Robyn Dixon", 1].
// Keep each short-id lowercase with no spaces, and never reuse one for a different person mid-season.
window.SS_FRANCHISES = [
  {
    id: "rhony", short: "RHONY", city: "New York City", exch: "New York Exchange",
    season: 16, airs: "Tuesdays", color: "#e3262e",
    cast: [
      ["sai", "Sai De Silva"], ["erin", "Erin Lichy"], ["jessel", "Jessel Taank"],
      ["hailey", "Hailey Glassman"], ["erika", "Erika Hammond"], ["daisy", "Daisy Toye"],
      ["carole", "Carole Radziwill"]
    ]
  },
  {
    id: "rhonj", short: "RHONJ", city: "New Jersey", exch: "New Jersey Exchange",
    season: 15, airs: "Tuesdays", color: "#00a19a", ipo: "2027-01-19",
    cast: [
      ["teresa", "Teresa Giudice"], ["melissa", "Melissa Gorga"], ["dolores", "Dolores Catania"],
      ["malvina", "Malvina Blloshmi"], ["xio", "Xio Cammarota"], ["juliette", "Juliette Collazo"],
      ["deeba", "Deeba Patel"], ["natia", "Natia Rufolo"], ["vanessa", "Vanessa Barerra", 1]
    ]
  },
  {
    id: "rhoslc", short: "RHOSLC", city: "Salt Lake City", exch: "Salt Lake Exchange",
    season: 7, airs: "Wednesdays", color: "#ff2e88",
    cast: [
      ["lisa", "Lisa Barlow"], ["mary", "Mary Cosby"], ["heather", "Heather Gay"],
      ["angie", "Angie Katsanevas"], ["meredith", "Meredith Marks"], ["bronwyn", "Bronwyn Newport"],
      ["whitney", "Whitney Rose"], ["britani", "Britani Bateman", 1], ["ashley", "Ashley Quai", 1]
    ]
  },
  {
    id: "rhop", short: "RHOP", city: "Potomac", exch: "Potomac Exchange",
    season: 11, airs: "Sundays", color: "#6c2bd9",
    cast: [
      ["karen", "Karen Huger"], ["gizelle", "Gizelle Bryant"], ["ashley", "Ashley Darby"],
      ["wendy", "Wendy Osefo"], ["stacey", "Stacey Rusch"], ["tia", "Tia Glover"],
      ["courtney", "Courtney Ajinça"], ["robyn", "Robyn Dixon", 1], ["monique", "Monique Samuels", 1]
    ]
  }
];
