import java.util.Scanner;

public class Reordered {
    static class Node {
        int data;
        Node next;
        Node(int data) {
            this.data = data;
            this.next = null;
        }
    }

    static Node start = null;

    // how many nodes?
    static int count() {
        int total = 0;
        Node t = start;
        while (t != null) {
            total++;
            t = t.next;
        }
        return total;
    }

    // print the list
    static void display() {
        Node t = start;
        while (t != null) {
            System.out.print(t.data + " -> ");
            t = t.next;
        }
        System.out.println("null");
    }

    static void insert(int value) {
        Node node = new Node(value);
        if (start == null) {
            start = node;
            return;
        }
        Node t = start;
        while (t.next != null) {
            t = t.next;
        }
        t.next = node;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) {
            insert(sc.nextInt());
        }
        display();
        System.out.println("Count: " + count());
    }
}