# Lab 3: Linked List

class Node:
    def __init__(self, data):
        self.data = data
        self.next = None


head = None


def insert(value):
    """Add a number at the end of the list."""
    global head
    node = Node(value)
    if head is None:
        head = node
        return
    temp = head
    while temp.next is not None:
        temp = temp.next
    temp.next = node


def display():
    temp = head
    while temp is not None:
        print(temp.data, end=" -> ")
        temp = temp.next
    print("None")


def count():
    total = 0
    temp = head
    while temp is not None:
        total += 1
        temp = temp.next
    return total


n = int(input())
for i in range(n):
    insert(int(input()))
display()
print("Count:", count())