class Node:
    def __init__(self, data):
        self.data = data
        self.next = None


start = None


# how many nodes?
def count():
    total = 0
    t = start
    while t is not None:
        total += 1
        t = t.next
    return total


# print the list
def display():
    t = start
    while t is not None:
        print(t.data, end=" -> ")
        t = t.next
    print("None")


def insert(value):
    global start
    node = Node(value)
    if start is None:
        start = node
        return
    t = start
    while t.next is not None:
        t = t.next
    t.next = node


n = int(input())
for i in range(n):
    insert(int(input()))
display()
print("Count:", count())