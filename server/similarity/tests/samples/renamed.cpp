// Lab 3 - Linked List
// Student: Nimal
#include <iostream>
using namespace std;

/* one box in the list */
struct Item {
    int val;      // the number
    Item* link;   // next box
};

// add a new box at the end
void addLast(Item*& first, int x) {
    Item* box = new Item;
    box->val = x;
    box->link = nullptr;

    if (first == nullptr) {
        first = box;   // list was empty
        return;
    }

    Item* cur = first;
    while (cur->link != nullptr) {
        cur = cur->link;
    }
    cur->link = box;
}

// add all numbers
int total(Item* first) {
    int t = 0;
    while (first != nullptr) {
        t += first->val;
        first = first->link;
    }
    return t;
}

int main() {
    Item* first = nullptr;
    addLast(first, 5);
    addLast(first, 15);
    addLast(first, 25);
    cout << "Total is: " << total(first) << endl;
    return 0;
}