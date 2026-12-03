#include <iostream>
using namespace std;

class LinkedList {
private:
    struct Node {
        int data;
        Node* next;
        Node(int d) : data(d), next(nullptr) {}
    };
    Node* head;
    Node* tail;

public:
    LinkedList() : head(nullptr), tail(nullptr) {}

    void push(int d) {
        Node* n = new Node(d);
        if (!tail) {
            head = tail = n;
        } else {
            tail->next = n;
            tail = n;
        }
    }

    int sum() {
        int s = 0;
        for (Node* p = head; p; p = p->next) s += p->data;
        return s;
    }
};

int main() {
    LinkedList list;
    for (int i = 1; i <= 3; i++) {
        list.push(i * 10);
    }
    cout << list.sum() << "\n";
    return 0;
}