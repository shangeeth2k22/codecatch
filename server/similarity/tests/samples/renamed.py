'''
My linked list lab
written by me :)
'''


class Item:
    def __init__(self, val):
        self.val = val
        self.link = None


first = None


def add(x):
    global first
    it = Item(x)
    if first is None:
        first = it
        return
    cur = first
    while cur.link is not None:
        cur = cur.link   # go to the last item
    cur.link = it


def show():
    cur = first
    while cur is not None:
        print(cur.val, end=" => ")
        cur = cur.link
    print("end")


def size():
    c = 0
    cur = first
    while cur is not None:
        c += 1
        cur = cur.link
    return c


k = int(input())
for j in range(k):
    add(int(input()))
show()
print("Size =", size())