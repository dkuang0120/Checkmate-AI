//PST 
//makes the AI smarter by evaluating the position of the pieces on the board
const PST = {

//bishop table
//rewards bishop for controling dialgonal lines
//encourages active positioning of the bishop
        b:[-20,-10,-10,-10,-10,-10,-10,-20,
            -10,0,0,0,0,0,0,-10,
            -10,0,5,10,10,5,0,-10,
            -10,5,5,10,10,5,5,-10,
            -10,0,10,10,10,10,10,-10,
            -10,0,10,10,10,10,0,-10,
            -10,5,0,0,0,0,5,-10,
            -20,-10,-10,-10,-10,-10,-10,-20   
        ],
//knight table
//rewards knight for being in the center of the board
//punishes knight for being on the edges of the board
        n:[-50,-40,-30,-30,-30,-30,-40,-50,
        -40,-20,0,0,0,0,-20,-40,
        -30,0,10,15,15,10,0,-30,
        -30,5,15,20,20,15,5,-30,
        -30,0,15,20,20,15,0,-30,
        -30,5,10,15,15,10,5,-30,
        -40,-20,0,5,5,0,-20,-40,
        -50,-40,-30,-30,-30,-30,-40,-50],
//pawn table
//rewards pawn for being in the center of the board
//punishes pawn for in weak poisiton
//encourahes pawn to promote
        p: [0,0,0,0,0,0,0,0,
        50,50,50,50,50,50,50,50,
        10,10,20,30,30,20,10,10,
        5,5,10,25,25,10,5,5,
        0,0,0,20,20,0,0,0,
        5,-5,-10,0,0,-10,-5,5,
        5,10,10,-20,-20,10,10,5,
        0,0,0,0,0,0,0,0],
//rook table
//rewards rook for occupying useful files and ranks
//encourages rook to be active and not stuck in the back rank
        r:[
            0,0,0,0,0,0,0,0,
            5,10,10,10,10,10,10,5,
            -5,0,0,0,0,0,0,-5,
            -5,0,0,0,0,0,0,-5,
            -5,0,0,0,0,0,0,-5,
            -5,0,0,0,0,0,0,-5,
            -5,0,0,0,0,0,0,-5,
            0,0,0,5,5,0,0,0
        ],

        //queentable
        //rewardsqueen for taking center
        //punishes for poor position with current layout
        q:[
            -20,-10,-10,-5,-5,-10,-10,-20,
            -10,0,0,0,0,0,0,-10,
            -10,0,5,5,5,5,0,-10,
            -5,0,5,5,5,5,0,-5,
            0,0,5,5,5,5,0,-5,
            -10,5,5,5,5,5,0,-10,
            -10,0,5,0,0,0,0,-10,
            -20,-10,-10,-5,-5,-10,-10,-20
        ],
//encoruages king to start making moves the further the game progresses

        k:[
            -30,-40,-40,-50,-50,-40,-40,-30,
            -30,-40,-40,-50,-50,-40,-40,-30,
            -30,-40,-40,-50,-50,-40,-40,-30,
            -20,-30,-30,-40,-40,-30,-30,-20,
            -20,-30,-30,-40,-40,-30,-30,-20,
            -10,-20,-20,-20,-20,-20,-20,-10,
            20,20,0,0,0,0,20,20,
            20,30,10,0,0,10,30,20
        ],

        //endkingtable
        //encorages king to start making moves at the end
        //rewards for moving to safe spots towards the middle
        //focuses to defend or attack
        //penalizes for king on the sides

        ke:[
            -50,-40,-30,-20,-20,-30,-40,-50,
            -30,-20,-10,0,0,-10,-20,-30,
            -30,-10,20,30,30,20,-10,-30,
            -30,-10,30,40,40,30,-10,-30,
            -30,-10,30,40,40,30,-10,-30,
            -30,-10,20,30,30,20,-10,-30,
            -30,-30,0,0,0,0,-30,-30,
            -50,-30,-30,-30,-30,-30,-30,-50
        ]
};
