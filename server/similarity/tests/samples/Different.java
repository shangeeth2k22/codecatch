import java.util.ArrayList;
import java.util.Scanner;

public class Different {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        ArrayList<Integer> list = new ArrayList<>();

        int n = sc.nextInt();
        while (n-- > 0) {
            list.add(sc.nextInt());
        }

        StringBuilder out = new StringBuilder();
        for (int x : list) {
            out.append(x).append(" -> ");
        }
        out.append("null");

        System.out.println(out);
        System.out.println("Count: " + list.size());
    }
}