class Node {
    constructor(value) {
        this.value = value;
        this.left = null;
        this.right = null;
        this.height = 1;
    }
}

class AVLTree {
    constructor() {
        this.root = null;
    }

    height(node) {
        return node ? node.height : 0;
    }

    getBalance(node) {
        return node ? this.height(node.left) - this.height(node.right) : 0;
    }

    rightRotate(y) {
        let x = y.left;
        let T2 = x.right;

        x.right = y;
        y.left = T2;

        y.height = 1 + Math.max(this.height(y.left), this.height(y.right));
        x.height = 1 + Math.max(this.height(x.left), this.height(x.right));

        return x;
    }

    leftRotate(x) {
        let y = x.right;
        let T2 = y.left;

        y.left = x;
        x.right = T2;

        x.height = 1 + Math.max(this.height(x.left), this.height(x.right));
        y.height = 1 + Math.max(this.height(y.left), this.height(y.right));

        return y;
    }

    insert(node, value) {
        if (!node) return new Node(value);

        if (value < node.value) node.left = this.insert(node.left, value);
        else if (value > node.value) node.right = this.insert(node.right, value);
        else return node; // duplicate values not allowed

        node.height = 1 + Math.max(this.height(node.left), this.height(node.right));

        return node;
    }

    add(value) {
        this.root = this.insert(this.root, value);
        drawTree(this.root);
        checkBalance();
        addLog("Inserted: " + value);
    }

    minValueNode(node) {
        let current = node;
        while (current.left) current = current.left;
        return current;
    }

    deleteNodeRec(node, value) {
        if (!node) return node;

        if (value < node.value) node.left = this.deleteNodeRec(node.left, value);
        else if (value > node.value) node.right = this.deleteNodeRec(node.right, value);
        else {
            if (!node.left || !node.right) {
                node = node.left ? node.left : node.right;
            } else {
                let temp = this.minValueNode(node.right);
                node.value = temp.value;
                node.right = this.deleteNodeRec(node.right, temp.value);
            }
        }

        if (!node) return node;

        node.height = 1 + Math.max(this.height(node.left), this.height(node.right));

        return node;
    }

    delete(value) {
        this.root = this.deleteNodeRec(this.root, value);
        drawTree(this.root);
        checkBalance();
        addLog("Deleted: " + value);
    }
}

// CONTROLS 
const tree = new AVLTree();
const canvas = document.getElementById("treeCanvas");
const ctx = canvas.getContext("2d");

function insertNode() {
    const value = parseInt(document.getElementById("valueInput").value);
    if (!isNaN(value)) {
        tree.add(value);
        document.getElementById("valueInput").value = "";
    }
}

function deleteNode() {
    const value = parseInt(document.getElementById("valueInput").value);
    if (!isNaN(value)) {
        tree.delete(value);
        document.getElementById("valueInput").value = "";
    }
}

function rotateLeft() {
    const value = parseInt(document.getElementById("valueInput").value);
    if (isNaN(value)) return;
    tree.root = manualRotateLeft(tree.root, value);
    drawTree(tree.root);
    checkBalance();
    addLog("Left Rotation on: " + value);
}

function rotateRight() {
    const value = parseInt(document.getElementById("valueInput").value);
    if (isNaN(value)) return;
    tree.root = manualRotateRight(tree.root, value);
    drawTree(tree.root);
    checkBalance();
    addLog("Right Rotation on: " + value);
}

function manualRotateLeft(node, value) {
    if (!node) return null;
    if (node.value === value) return tree.leftRotate(node);
    node.left = manualRotateLeft(node.left, value);
    node.right = manualRotateLeft(node.right, value);
    node.height = 1 + Math.max(tree.height(node.left), tree.height(node.right));
    return node;
}

function manualRotateRight(node, value) {
    if (!node) return null;
    if (node.value === value) return tree.rightRotate(node);
    node.left = manualRotateRight(node.left, value);
    node.right = manualRotateRight(node.right, value);
    node.height = 1 + Math.max(tree.height(node.left), tree.height(node.right));
    return node;
}

//DRAW TREE 
function drawTree(root) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!root) return;

    const levelGap = 80;

    function drawNode(node, x, y, dx, parent = null) {
        if (!node) return;

        // draw connection
        if (parent) {
            ctx.beginPath();
            ctx.moveTo(parent.x, parent.y);
            ctx.lineTo(x, y);
            ctx.strokeStyle = "#000";
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        // node circle
        let balance = tree.getBalance(node);
        ctx.fillStyle = Math.abs(balance) <= 1 ? "green" : "red";
        ctx.beginPath();
        ctx.arc(x, y, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#000";
        ctx.stroke();

        // node text
        ctx.fillStyle = "#fff";
        ctx.font = "14px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(node.value + "(" + balance + ")", x, y);

        node.x = x;
        node.y = y;

        let nextDx = Math.max(dx / 1.5, 30);
        drawNode(node.left, x - nextDx, y + levelGap, nextDx, node);
        drawNode(node.right, x + nextDx, y + levelGap, nextDx, node);
    }

    drawNode(root, canvas.width / 2, 50, canvas.width / 4, null);
}

//  LOG SYSTEM 
function addLog(message) {
    const logBox = document.getElementById("logContent");
    const time = new Date().toLocaleTimeString();
    logBox.innerHTML += `[${time}] ${message}<br>`;
    logBox.scrollTop = logBox.scrollHeight;
}

// BALANCE CHECK SYSTEM 
function isBalanced(node) {
    if (!node) return true;

    let lh = tree.height(node.left);
    let rh = tree.height(node.right);

    if (Math.abs(lh - rh) > 1) return false;

    return isBalanced(node.left) && isBalanced(node.right);
}

function checkBalance() {
    const result = isBalanced(tree.root);
    updateBalanceStatus(result);
}

function updateBalanceStatus(isBalancedFlag) {
    const statusBox = document.getElementById("balanceStatus");
    if (isBalancedFlag) {
        statusBox.textContent = "BALANCED";
        statusBox.style.background = "#b6f7b6";
        statusBox.style.color = "#0b6b0b";
    } else {
        statusBox.textContent = "UNBALANCED";
        statusBox.style.background = "#ffb6b6";
        statusBox.style.color = "#8b0000";
    }
}