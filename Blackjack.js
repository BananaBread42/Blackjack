
let dealerSum = 0;
let yourSum = 0;

let dealerAceCount = 0;
let yourAceCount = 0;

let hidden;
let deck = [];

let yourMoney = 1000;
let dealerMoney = 1000;
let currentBet = 0;

let canHit = false;
let gameOver = false;
let matchOver = false;

window.onload = function () {
    document.getElementById("deal").addEventListener("click", deal);
    document.getElementById("hit").addEventListener("click", hit);
    document.getElementById("stay").addEventListener("click", stay);
    document.getElementById("restart").addEventListener("click", restartGame);

    updateMoney();
    resetRoundDisplay();
};

function updateMoney() {
    document.getElementById("your-money").innerText = yourMoney;
    document.getElementById("dealer-money").innerText = dealerMoney;
}

function resetRoundDisplay() {
    dealerSum = 0;
    yourSum = 0;
    dealerAceCount = 0;
    yourAceCount = 0;

    hidden = null;
    deck = [];

    gameOver = false;
    canHit = false;

    document.getElementById("dealer-cards").innerHTML = "";
    document.getElementById("your-cards").innerHTML = "";

    document.getElementById("dealer-sum").innerText = "";
    document.getElementById("your-sum").innerText = "";

    document.getElementById("results").innerText = "";

    document.getElementById("hit").disabled = true;
    document.getElementById("stay").disabled = true;
    document.getElementById("deal").disabled = matchOver;
    document.getElementById("bet-amount").disabled = matchOver;
}

function buildDeck() {
    let values = [
        "A", "2", "3", "4", "5", "6", "7",
        "8", "9", "10", "J", "Q", "K"
    ];

    let types = ["C", "D", "H", "S"];

    deck = [];

    for (let type of types) {
        for (let value of values) {
            deck.push(value + "-" + type);
        }
    }
}

function shuffleDeck() {
    for (let i = deck.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));

        let temp = deck[i];
        deck[i] = deck[j];
        deck[j] = temp;
    }
}

function deal() {
    if (matchOver || canHit) return;

    let betInput = document.getElementById("bet-amount");
    let bet = Number(betInput.value);

    let maxBet = Math.min(yourMoney, dealerMoney);

    if (!Number.isInteger(bet) || bet < 1 || bet > maxBet) {
        document.getElementById("bet-message").innerText =
            "Enter a whole-number bet between £1 and £" + maxBet;
        return;
    }

    currentBet = bet;

    document.getElementById("bet-message").innerText =
        "You are betting £" + currentBet;

    resetRoundDisplay();

    buildDeck();
    shuffleDeck();

    hidden = deck.pop();

    dealerSum += getValue(hidden);
    dealerAceCount += checkAce(hidden);

    let dealerCard = deck.pop();

    dealerSum += getValue(dealerCard);
    dealerAceCount += checkAce(dealerCard);

    let dealerImage = document.createElement("img");
    dealerImage.src = "./cards/BACK.png";
    dealerImage.alt = "Hidden dealer card";
    document.getElementById("dealer-cards").append(dealerImage);

    let dealerImage2 = document.createElement("img");
    dealerImage2.src = "./cards/" + dealerCard + ".png";
    dealerImage2.alt = dealerCard;
    document.getElementById("dealer-cards").append(dealerImage2);

    for (let i = 0; i < 2; i++) {
        let card = deck.pop();

        yourSum += getValue(card);
        yourAceCount += checkAce(card);

        let image = document.createElement("img");
        image.src = "./cards/" + card + ".png";
        image.alt = card;

        document.getElementById("your-cards").append(image);
    }

    document.getElementById("dealer-sum").innerText = "?";
    document.getElementById("your-sum").innerText = yourSum;

    canHit = true;

    document.getElementById("deal").disabled = true;
    document.getElementById("bet-amount").disabled = true;
    document.getElementById("hit").disabled = false;
    document.getElementById("stay").disabled = false;

    if (yourSum === 21) {
        finishGame();
    }
}

function hit() {
    if (!canHit || gameOver) return;

    let card = deck.pop();

    yourSum += getValue(card);
    yourAceCount += checkAce(card);

    let image = document.createElement("img");
    image.src = "./cards/" + card + ".png";
    image.alt = card;

    document.getElementById("your-cards").append(image);

    yourSum = reduceAce(yourSum, yourAceCount);
    yourAceCount = countRemainingAces(yourSum, yourAceCount);

    document.getElementById("your-sum").innerText = yourSum;

    if (yourSum > 21) {
        finishGame();
    }
}

function stay() {
    if (!canHit || gameOver) return;

    canHit = false;

    dealerSum = reduceAce(dealerSum, dealerAceCount);
    dealerAceCount = countRemainingAces(dealerSum, dealerAceCount);

    while (dealerSum < 17) {
        let card = deck.pop();

        dealerSum += getValue(card);
        dealerAceCount += checkAce(card);

        dealerSum = reduceAce(dealerSum, dealerAceCount);
        dealerAceCount = countRemainingAces(dealerSum, dealerAceCount);

        let image = document.createElement("img");
        image.src = "./cards/" + card + ".png";
        image.alt = card;

        document.getElementById("dealer-cards").append(image);
    }

    finishGame();
}

function finishGame() {
    if (gameOver) return;

    gameOver = true;
    canHit = false;

    document.getElementById("hit").disabled = true;
    document.getElementById("stay").disabled = true;

    let hiddenImage = document.getElementById("dealer-cards").firstChild;

    if (hiddenImage) {
        hiddenImage.src = "./cards/" + hidden + ".png";
        hiddenImage.alt = hidden;
    }

    dealerSum = reduceAce(dealerSum, dealerAceCount);

    document.getElementById("dealer-sum").innerText = dealerSum;
    document.getElementById("your-sum").innerText = yourSum;

    let message = "";

    if (yourSum > 21) {
        message = "YOU BUSTED! DEALER WINS!";
        yourMoney -= currentBet;
        dealerMoney += currentBet;
    } else if (dealerSum > 21 || yourSum > dealerSum) {
        message = "YOU WIN! NICE HAND!";
        yourMoney += currentBet;
        dealerMoney -= currentBet;
    } else if (yourSum < dealerSum) {
        message = "DEALER WINS! BETTER LUCK NEXT TIME!";
        yourMoney -= currentBet;
        dealerMoney += currentBet;
    } else {
        message = "IT'S A DRAW! YOUR BET IS RETURNED.";
    }

    yourMoney = Math.max(0, yourMoney);
    dealerMoney = Math.max(0, dealerMoney);

    updateMoney();

    if (yourMoney <= 0) {
        message += " YOU'VE RUN OUT OF MONEY. DEALER WINS THE MATCH!";
        matchOver = true;
    } else if (dealerMoney <= 0) {
        message += " THE DEALER IS BROKE. YOU WIN THE MATCH!";
        matchOver = true;
    }

    document.getElementById("results").innerText = message;

    if (matchOver) {
        document.getElementById("bet-message").innerText =
            "MATCH OVER! PRESS ↻ TO PLAY AGAIN.";

        document.getElementById("deal").disabled = true;
        document.getElementById("bet-amount").disabled = true;
    } else {
        document.getElementById("bet-message").innerText =
            "Round finished! Choose your next bet.";

        document.getElementById("deal").innerText = "DEAL NEXT ROUND";
        document.getElementById("deal").disabled = false;
        document.getElementById("bet-amount").disabled = false;

        document.getElementById("bet-amount").max =
            Math.min(yourMoney, dealerMoney);
    }
}

function restartGame() {
    yourMoney = 1000;
    dealerMoney = 1000;
    currentBet = 0;
    matchOver = false;

    document.getElementById("deal").innerText = "DEAL CARDS";
    document.getElementById("bet-amount").value = 100;
    document.getElementById("bet-amount").max = 1000;

    document.getElementById("bet-message").innerText =
        "Choose your bet to start!";

    updateMoney();
    resetRoundDisplay();
}

function getValue(card) {
    let data = card.split("-")[0];

    if (data === "A") return 11;

    if (data === "K" || data === "Q" || data === "J") {
        return 10;
    }

    return Number(data);
}

function checkAce(card) {
    return card.split("-")[0] === "A" ? 1 : 0;
}

function reduceAce(total, aceCount) {
    while (total > 21 && aceCount > 0) {
        total -= 10;
        aceCount--;
    }

    return total;
}

function countRemainingAces(total, aceCount) {
    let remaining = aceCount;

    while (total > 21 && remaining > 0) {
        total -= 10;
        remaining--;
    }

    return remaining;
}
