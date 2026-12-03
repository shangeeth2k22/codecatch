#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* next;
};

int sumList(Node* start) {
    int sum1 = 0;
    while (start != nullptr) {
        //comment
        sum1 += start->data;
        start = start->next;
    }
    return sum1;
}

void insertEnd(Node*& head, int value) {
    Node* newNode = new Node;
    newNode->data = value;
    newNode->next = nullptr;

    if (head == nullptr) {
        head = newNode;
        return;
    }

    Node* temp = head;
    while (temp->next != nullptr) {
        temp = temp->next;
    }
    temp->next = newNode;
}


int main() {
    Node* head = nullptr;
    insertEnd(head, 10);
    insertEnd(head, 20);
    insertEnd(head, 30);
    cout << "Sum = " << sumList(head) << endl;
    return 0;
}