// Reading copy of the classroom library and shop orders. Live results come only from the workbench.
window.S8Records = {
  "rows": {
    "Member": [
      [
        1,
        "Asha",
        "asha@school.example",
        "8A",
        true
      ],
      [
        2,
        "Ben",
        "ben@school.example",
        "8A",
        true
      ],
      [
        3,
        "Chen",
        "chen@school.example",
        "8B",
        false
      ],
      [
        4,
        "Dara",
        "dara@school.example",
        "8B",
        true
      ]
    ],
    "MemberCard": [
      [
        1,
        "CARD01",
        "2027-09-01"
      ],
      [
        2,
        "CARD02",
        "2027-09-01"
      ],
      [
        3,
        "CARD03",
        "2027-09-02"
      ],
      [
        4,
        "CARD04",
        "2027-09-02"
      ]
    ],
    "Book": [
      [
        1,
        "Atlas",
        "Reference"
      ],
      [
        2,
        "Orbit",
        "Fiction"
      ],
      [
        3,
        "River",
        "Fiction"
      ]
    ],
    "Copy": [
      [
        101,
        1,
        "A1"
      ],
      [
        102,
        1,
        "A1"
      ],
      [
        103,
        2,
        "B1"
      ],
      [
        104,
        3,
        "B2"
      ]
    ],
    "Loan": [
      [
        201,
        1,
        101,
        "2027-11-01",
        "09:15:00",
        2,
        false
      ],
      [
        202,
        1,
        102,
        "2027-10-01",
        "10:00:00",
        4,
        true
      ],
      [
        203,
        2,
        102,
        "2027-11-02",
        "11:20:00",
        6,
        false
      ],
      [
        204,
        3,
        103,
        "2027-10-03",
        "14:30:00",
        0,
        true
      ],
      [
        205,
        2,
        103,
        "2027-11-03",
        "12:10:00",
        3,
        false
      ]
    ]
  },
  "sql": {
    "default": "SELECT * FROM Member ORDER BY MemberID;",
    "dictionary-add-note": "ALTER TABLE Member ADD Note VARCHAR(80);",
    "integrity-duplicate": "INSERT INTO Member VALUES (1, 'Another member', 'another@school.example', '8A', TRUE);",
    "integrity-orphan": "INSERT INTO Loan VALUES (207, 99, 104, '2027-11-04', '09:00:00', 1, FALSE);",
    "integrity-negative": "UPDATE Loan SET Fee = -1 WHERE LoanID = 201;",
    "integrity-delete-parent": "DELETE FROM Member WHERE MemberID = 1;",
    "security-read": "SELECT MemberID, MemberName FROM Member ORDER BY MemberID;",
    "security-write": "UPDATE Loan SET Returned = TRUE WHERE LoanID = 203;",
    "backup-change": "UPDATE Loan SET Returned = TRUE, Fee = 0 WHERE LoanID = 203;",
    "select": "SELECT MemberID, MemberName\nFROM Member\nORDER BY MemberID;",
    "where": "SELECT LoanID, Fee\nFROM Loan\nWHERE Returned = FALSE AND Fee >= 3\nORDER BY LoanID;",
    "order": "SELECT LoanID, Fee\nFROM Loan\nORDER BY Fee DESC, LoanID ASC;",
    "group": "SELECT MemberID, COUNT(*) AS LoanCount, SUM(Fee) AS TotalFee\nFROM Loan\nGROUP BY MemberID\nORDER BY MemberID;",
    "join": "SELECT Member.MemberName, Loan.LoanID\nFROM Member INNER JOIN Loan\nON Member.MemberID = Loan.MemberID\nORDER BY Loan.LoanID;",
    "aggregate": "SELECT SUM(Fee) AS TotalFee, COUNT(*) AS LoanCount, AVG(Fee) AS MeanFee\nFROM Loan;",
    "combined": "SELECT Member.MemberID, Member.MemberName,\n       COUNT(*) AS LoanCount, SUM(Loan.Fee) AS TotalFee\nFROM Member INNER JOIN Loan ON Member.MemberID = Loan.MemberID\nWHERE Loan.Returned = FALSE\nGROUP BY Member.MemberID, Member.MemberName\nORDER BY SUM(Loan.Fee) DESC, Member.MemberID;",
    "create-database": "CREATE DATABASE LibraryBuild;",
    "create-tables": "CREATE TABLE Member (\n  MemberID INTEGER PRIMARY KEY,\n  MemberName VARCHAR(40) NOT NULL,\n  SchoolEmail VARCHAR(80) UNIQUE NOT NULL,\n  TutorGroup VARCHAR(4),\n  Active BOOLEAN NOT NULL\n);\nCREATE TABLE MemberCard (\n  MemberID INTEGER PRIMARY KEY REFERENCES Member(MemberID),\n  CardCode CHARACTER(6) UNIQUE NOT NULL,\n  IssueDate DATE NOT NULL\n);\nCREATE TABLE Book (\n  BookID INTEGER PRIMARY KEY,\n  Title VARCHAR(60) NOT NULL,\n  Category VARCHAR(20)\n);\nCREATE TABLE Copy (\n  CopyID INTEGER PRIMARY KEY,\n  BookID INTEGER NOT NULL REFERENCES Book(BookID),\n  ShelfCode VARCHAR(8)\n);\nCREATE TABLE Loan (\n  LoanID INTEGER PRIMARY KEY,\n  MemberID INTEGER NOT NULL REFERENCES Member(MemberID),\n  CopyID INTEGER NOT NULL REFERENCES Copy(CopyID),\n  BorrowDate DATE NOT NULL,\n  BorrowTime TIME NOT NULL,\n  Fee REAL NOT NULL CHECK (Fee >= 0),\n  Returned BOOLEAN NOT NULL\n);",
    "insert-fixture": "INSERT INTO Member VALUES\n(1, 'Asha', 'asha@school.example', '8A', TRUE),\n(2, 'Ben', 'ben@school.example', '8A', TRUE),\n(3, 'Chen', 'chen@school.example', '8B', FALSE),\n(4, 'Dara', 'dara@school.example', '8B', TRUE);\nINSERT INTO MemberCard VALUES\n(1, 'CARD01', '2027-09-01'),\n(2, 'CARD02', '2027-09-01'),\n(3, 'CARD03', '2027-09-02'),\n(4, 'CARD04', '2027-09-02');\nINSERT INTO Book VALUES\n(1, 'Atlas', 'Reference'),\n(2, 'Orbit', 'Fiction'),\n(3, 'River', 'Fiction');\nINSERT INTO Copy VALUES\n(101, 1, 'A1'),\n(102, 1, 'A1'),\n(103, 2, 'B1'),\n(104, 3, 'B2');\nINSERT INTO Loan VALUES\n(201, 1, 101, '2027-11-01', '09:15:00', 2, FALSE),\n(202, 1, 102, '2027-10-01', '10:00:00', 4, TRUE),\n(203, 2, 102, '2027-11-02', '11:20:00', 6, FALSE),\n(204, 3, 103, '2027-10-03', '14:30:00', 0, TRUE),\n(205, 2, 103, '2027-11-03', '12:10:00', 3, FALSE);",
    "alter-column": "ALTER TABLE Member ADD Note VARCHAR(80);",
    "add-primary-key": "CREATE TABLE ReadingGroup (GroupID INTEGER, GroupName VARCHAR(40));\nALTER TABLE ReadingGroup ADD PRIMARY KEY (GroupID);",
    "add-foreign-key": "CREATE TABLE ReadingGroupMember (GroupID INTEGER, MemberID INTEGER, PRIMARY KEY (GroupID, MemberID));\nALTER TABLE ReadingGroupMember ADD FOREIGN KEY (MemberID) REFERENCES Member(MemberID);",
    "insert": "INSERT INTO Member (MemberID, MemberName, SchoolEmail, TutorGroup, Active)\nVALUES (5, 'Elena', 'elena@school.example', '8B', TRUE);",
    "update": "UPDATE Loan\nSET Returned = TRUE, Fee = 0\nWHERE LoanID = 203;",
    "delete": "DELETE FROM Loan\nWHERE LoanID = 204;",
    "dictionary-add-email": "ALTER TABLE Member ADD Note VARCHAR(80);"
  },
  "order1NF": [
    [
      501,
      "C7",
      "Amina",
      "P1",
      "Pen",
      2,
      3
    ],
    [
      501,
      "C7",
      "Amina",
      "P2",
      "Pad",
      5,
      1
    ],
    [
      502,
      "C7",
      "Amina",
      "P1",
      "Pen",
      2,
      2
    ]
  ],
  "orderRelations": {
    "Product": {
      "headers": [
        "ProductID (PK)",
        "ProductName",
        "UnitPrice"
      ],
      "rows": [
        [
          "P1",
          "Pen",
          2
        ],
        [
          "P2",
          "Pad",
          5
        ]
      ]
    },
    "SalesOrder2NF": {
      "headers": [
        "OrderID (PK)",
        "CustomerID",
        "CustomerName"
      ],
      "rows": [
        [
          501,
          "C7",
          "Amina"
        ],
        [
          502,
          "C7",
          "Amina"
        ]
      ]
    },
    "OrderLine": {
      "headers": [
        "OrderID (PK, FK)",
        "ProductID (PK, FK)",
        "Quantity"
      ],
      "rows": [
        [
          501,
          "P1",
          3
        ],
        [
          501,
          "P2",
          1
        ],
        [
          502,
          "P1",
          2
        ]
      ]
    },
    "SalesOrder": {
      "headers": [
        "OrderID (PK)",
        "CustomerID (FK)"
      ],
      "rows": [
        [
          501,
          "C7"
        ],
        [
          502,
          "C7"
        ]
      ]
    },
    "Customer": {
      "headers": [
        "CustomerID (PK)",
        "CustomerName"
      ],
      "rows": [
        [
          "C7",
          "Amina"
        ]
      ]
    }
  }
};
