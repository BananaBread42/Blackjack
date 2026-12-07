
let dealerSum = 0;
let yourSum = 0;

let dealerAceCount = 0;
let yourAceCount = 0;

let hidden;
let deck;

let yourMoney = 1000;
let dealerMoney = 1000;

let currentBet = 0;

let canHit = false;
let gameOver = false;
let matchOver = false;

// Start game
window.onload = function() {

    document.getElementById("deal").addEventListener("click", deal);
    document.getElementById("hit").addEventListener("click", hit);
    document.getElementById("stay").addEventListener("click", stay);
    document.getElementById("restart").addEventListener("click", restartGame);

    updateMoney();
    resetRoundDisplay();
};

// Build deck
function buildDeck() {

    let values = [
        "A", "2", "3", "4", "5", "6",
        "7", "8", "9", "10", "J", "Q", "K"
    ];

    let types = ["C", "D", "H", "S"];

    deck = [];

    for (let i = 0; i < types.length; i++) {
        for (let j = 0; j < values.length; j++) {
            deck.push(values[j] + "-" + types[i]);
        }
    }
}

// Shuffle deck
function shuffleDeck() {

    for (let i = 0; i < deck.length; i++) {

        let j = Math.floor(Math.random() * deck.length);

        let temp = deck[i];
        deck[i] = deck[j];
        deck[j] = temp;
    }
}

// Update money displays
function updateMoney() {

    document.getElementById("your-money").innerText = yourMoney;
    document.getElementById("dealer-money").innerText = dealerMoney;

    let maximumBet = Math.min(yourMoney, dealerMoney);

    document.getElementById("bet-amount").max = maximumBet;
}

// Clear the table
function resetRoundDisplay() {

    dealerSum = 0;
    yourSum = 0;

    dealerAceCount = 0;
    yourAceCount = 0;

    canHit = false;
    gameOver = false;

    document.getElementById("dealer-cards").innerHTML = "";
    document.getElementById("your-cards").innerHTML = "";

    document.getElementById("dealer-sum").innerText = "";
    document.getElementById("your-sum").innerText = "";

    document.getElementById("results").innerText = "";

    document.getElementById("hit").disabled = true;
    document.getElementById("stay").disabled = true;

    document.getElementById("deal").disabled = matchOver;
    document.getElementById("bet-amount").disabled = matchOver;

    document.getElementById("bet-message").innerText =
        "Choose your bet to start!";

}

// Deal cards
function deal() {

    if (gameOver || matchOver) {
        return;
    }

    let bet = Number(document.getElementById("bet-amount").value);

    let maximumBet = Math.min(yourMoney, dealerMoney);

    // Check bet
    if (!Number.isInteger(bet) || bet < 1) {

        document.getElementById("bet-message").innerText =
            "Enter a valid bet!";

        return;
    }

    if (bet > maximumBet) {

        document.getElementById("bet-message").innerText =
            "You don't have enough money for that bet!";

        return;
    }

    currentBet = bet;

    resetRoundDisplay();

    document.getElementById("bet-amount").disabled = true;
    document.getElementById("deal").disabled = true;

    document.getElementById("bet-message").innerText =
        "Current bet: £" + currentBet;

    // Create deck
    buildDeck();
    shuffleDeck();

    // Dealer hidden card
    hidden = deck.pop();

    dealerSum += getValue(hidden);
    dealerAceCount += checkAce(hidden);

    let hiddenImg = document.createElement("img");

    hiddenImg.id = "hidden";
    hiddenImg.src = "./cards/BACK.png";

    document.getElementById("dealer-cards").append(hiddenImg);

    // Dealer visible card
    let dealerCard = deck.pop();

    let dealerImg = document.createElement("img");

    dealerImg.src = "./cards/" + dealerCard + ".png";

    dealerSum += getValue(dealerCard);
    dealerAceCount += checkAce(dealerCard);

    document.getElementById("dealer-cards").append(dealerImg);

    // Player gets two cards
    for (let i = 0; i < 2; i++) {

        let card = deck.pop();

        let cardImg = document.createElement("img");

        cardImg.src = "./cards/" + card + ".png";

        yourSum += getValue(card);
        yourAceCount += checkAce(card);

        document.getElementById("your-cards").append(cardImg);
    }

    // Display player score
    document.getElementById("your-sum").innerText =
        reduceAce(yourSum, yourAceCount);

    canHit = true;

    document.getElementById("hit").disabled = false;
    document.getElementById("stay").disabled = false;

    // Check for natural blackjack
    if (reduceAce(yourSum, yourAceCount) === 21) {
        finishGame();
    }

}

// Hit button
function hit() {

    if (!canHit || gameOver || matchOver) {
        return;
    }

    let card = deck.pop();

    let cardImg = document.createElement("img");

    cardImg.src = "./cards/" + card + ".png";

    yourSum += getValue(card);
    yourAceCount += checkAce(card);

    document.getElementById("your-cards").append(cardImg);

    let playerScore = reduceAce(yourSum, yourAceCount);

    document.getElementById("your-sum").innerText = playerScore;

    // Check if player busts
    if (playerScore > 21) {

        finishGame();

    }

}

// Stay button
function stay() {

    if (gameOver || !canHit || matchOver) {
        return;
    }

    finishGame();

}

// Finish round
function finishGame() {

    if (gameOver) {
        return;
    }

    gameOver = true;
    canHit = false;

    // Reveal dealer card
    document.getElementById("hidden").src =
        "./cards/" + hidden + ".png";

    // Calculate player score
    yourSum = reduceAce(yourSum, yourAceCount);

    // Dealer draws until 17 unless player has busted
    if (yourSum <= 21) {

        while (reduceAce(dealerSum, dealerAceCount) < 17) {

            let card = deck.pop();

            let cardImg = document.createElement("img");

            cardImg.src = "./cards/" + card + ".png";

            dealerSum += getValue(card);
            dealerAceCount += checkAce(card);

            document.getElementById("dealer-cards").append(cardImg);
        }

    }

    // Final scores
    dealerSum = reduceAce(dealerSum, dealerAceCount);

    document.getElementById("dealer-sum").innerText = dealerSum;
    document.getElementById("your-sum").innerText = yourSum;

    // Work out winner
    let message = "";

    if (yourSum > 21) {

        message = "YOU BUSTED! YOU LOSE!";
        dealerMoney += currentBet;
        yourMoney -= currentBet;

    }

    else if (dealerSum > 21) {

        message = "DEALER BUSTED! YOU WIN!";
        yourMoney += currentBet;
        dealerMoney -= currentBet;

    }

    else if (yourSum > dealerSum) {

        message = "YOU WIN! CRANK IT UP!";
        yourMoney += currentBet;
        dealerMoney -= currentBet;

    }

    else if (yourSum < dealerSum) {

        message = "YOU LOSE!";
        dealerMoney += currentBet;
        yourMoney -= currentBet;

    }

    else {

        message = "IT'S A TIE! MONEY RETURNED.";

    }

    // Update money
    updateMoney();

    // Check if someone has run out of money
    if (yourMoney <= 0) {

        yourMoney = 0;
        matchOver = true;

        message += " THE DEALER WINS THE GAME!";

    }

    else if (dealerMoney <= 0) {

        dealerMoney = 0;
        matchOver = true;

        message += " YOU WON THE WHOLE GAME!";

    }

    // Display result
    document.getElementById("results").innerText = message;

    // Update buttons
    document.getElementById("hit").disabled = true;
    document.getElementById("stay").disabled = true;

    document.getElementById("bet-amount").disabled = matchOver;

    document.getElementById("deal").disabled = matchOver;

    if (matchOver) {

        document.getElementById("bet-message").innerText =
            "GAME OVER! PRESS RESTART TO PLAY AGAIN.";

    } else {

        document.getElementById("bet-message").innerText =
            "Round finished! Place your next bet.";

        // Set maximum possible bet
        document.getElementById("bet-amount").value =
            Math.min(100, yourMoney, dealerMoney);

        document.getElementById("bet-amount").disabled = false;

    }

}

// Restart entire game
function restartGame() {

    yourMoney = 1000;
    dealerMoney = 1000;

    currentBet = 0;

    matchOver = false;

    updateMoney();

    document.getElementById("bet-amount").value = 100;

    resetRoundDisplay();

}

// Get card value
function getValue(card) {

    let data = card.split("-");
    let value = data[0];

    if (isNaN(value)) {

        if (value === "A") {
            return 11;
        }

        return 10;
    }

    return parseInt(value);
}

// Check for Ace
function checkAce(card) {

    if (card[0] === "A") {
        return 1;
    }

    return 0;
}

// Reduce Ace value if needed
function reduceAce(playerSum, playerAceCount) {

    while (playerSum > 21 && playerAceCount > 0) {

        playerSum -= 10;
        playerAceCount -= 1;

    }

    return playerSum;
}
