import java.util.*;

/* My linked list lab
   written by me :) */
public class Renamed {
    static class Item {
        int val;
        Item link;
        Item(int val) {
            this.val = val;
            this.link = null;
        }
    }

    static Item first = null;

    static void add(int x) {
        Item it = new Item(x);
        if (first == null) {
            first = it;
            return;
        }
        Item cur = first;
        while (cur.link != null) {
            cur = cur.link;   // go to the last item
        }
        cur.link = it;
    }

    static void show() {
        Item cur = first;
        while (cur != null) {
            System.out.print(cur.val + " => ");
            cur = cur.link;
        }
        System.out.println("end");
    }

    static int size() {
        int c = 0;
        Item cur = first;
        while (cur != null) {
            c++;
            cur = cur.link;
        }
        return c;
    }

    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        int k = input.nextInt();
        for (int j = 0; j < k; j++) {
            add(input.nextInt());
        }
        show();
        System.out.println("Size = " + size());
    }
}