import { useState, useEffect } from "react";

// ─────────────────────────────────────────────
// STORAGE KEYS
// ─────────────────────────────────────────────
const STORAGE_KEY   = "dsa_tracker_v1";
const ROADMAP_KEY   = "dsa_roadmap_v1";
const NOTES_KEY     = "dsa_notes_v1";

const DIFF_COLOR = { Easy: "#22C55E", Medium: "#F59E0B", Hard: "#EF4444" };

// ─────────────────────────────────────────────
// DATA — ARRAY MASTERY TOPICS
// ─────────────────────────────────────────────
const topics = [
  { id:1, emoji:"🧱", title:"Array Basics", color:"#FF6B35", concepts:[
    { name:"Declaration & Initialization", desc:"int arr[] = {1,2,3}; or int arr[5]; — static allocation on stack", code:"int arr[5] = {10, 20, 30, 40, 50};\nint n = sizeof(arr)/sizeof(arr[0]); // n = 5" },
    { name:"Indexing (0-based)", desc:"arr[0] is first, arr[n-1] is last. Out-of-bounds = undefined behavior!", code:"arr[0] = 10;  // first element\narr[4] = 50;  // last element (n=5)" },
    { name:"Traversal", desc:"Loop through all elements — O(n) time, O(1) space", code:"for(int i = 0; i < n; i++)\n    cout << arr[i];" },
    { name:"Dynamic Arrays (Vectors)", desc:"std::vector resizes automatically — use push_back, pop_back", code:"vector<int> v = {1,2,3};\nv.push_back(4); // O(1) amortized\nv.pop_back();   // O(1)" },
  ]},
  { id:2, emoji:"🔍", title:"Searching", color:"#4ECDC4", concepts:[
    { name:"Linear Search", desc:"Check each element one by one. O(n) time, works on unsorted arrays.", code:"for(int i = 0; i < n; i++)\n  if(arr[i] == target) return i;\nreturn -1;" },
    { name:"Binary Search", desc:"Array MUST be sorted. Split search space in half each time. O(log n).", code:"int lo=0, hi=n-1;\nwhile(lo<=hi){\n  int mid=(lo+hi)/2;\n  if(arr[mid]==target) return mid;\n  else if(arr[mid]<target) lo=mid+1;\n  else hi=mid-1;\n}\nreturn -1;" },
    { name:"Binary Search Variants", desc:"Lower bound, upper bound, first/last occurrence — very common in interviews", code:"// First occurrence of target\nint ans=-1;\nwhile(lo<=hi){\n  int mid=(lo+hi)/2;\n  if(arr[mid]==target){ans=mid; hi=mid-1;}\n  else if(arr[mid]<target) lo=mid+1;\n  else hi=mid-1;\n}" },
  ]},
  { id:3, emoji:"↕️", title:"Sorting", color:"#A78BFA", concepts:[
    { name:"Bubble Sort", desc:"Swap adjacent elements. O(n²) — good for learning only!", code:"for(int i=0;i<n-1;i++)\n  for(int j=0;j<n-i-1;j++)\n    if(arr[j]>arr[j+1])\n      swap(arr[j],arr[j+1]);" },
    { name:"Merge Sort", desc:"Divide & conquer. O(n log n), stable.", code:"void mergeSort(arr,l,r){\n  if(l>=r) return;\n  int m=(l+r)/2;\n  mergeSort(arr,l,m);\n  mergeSort(arr,m+1,r);\n  merge(arr,l,m,r);\n}" },
    { name:"Quick Sort", desc:"Pick pivot, partition around it. O(n log n) avg.", code:"int partition(arr,lo,hi){\n  int pivot=arr[hi], i=lo-1;\n  for(int j=lo;j<hi;j++)\n    if(arr[j]<=pivot) swap(arr[++i],arr[j]);\n  swap(arr[i+1],arr[hi]);\n  return i+1;\n}" },
    { name:"STL Sort", desc:"Use sort() from <algorithm> — O(n log n) introsort", code:"sort(arr, arr+n);\nsort(arr, arr+n, greater<int>());\nsort(v.begin(), v.end());" },
  ]},
  { id:4, emoji:"🪟", title:"Sliding Window", color:"#F59E0B", concepts:[
    { name:"Fixed Window", desc:"Window of fixed size k slides across array.", code:"int sum=0;\nfor(int i=0;i<k;i++) sum+=arr[i];\nint maxSum=sum;\nfor(int i=k;i<n;i++){\n  sum+=arr[i]-arr[i-k];\n  maxSum=max(maxSum,sum);\n}" },
    { name:"Variable Window", desc:"Expand right, shrink left when condition breaks. O(n).", code:"int l=0, sum=0, maxLen=0;\nfor(int r=0;r<n;r++){\n  sum+=arr[r];\n  while(sum>k) sum-=arr[l++];\n  maxLen=max(maxLen,r-l+1);\n}" },
  ]},
  { id:5, emoji:"👆👆", title:"Two Pointers", color:"#10B981", concepts:[
    { name:"Opposite Ends", desc:"One pointer at start, one at end. Move inward. Works on sorted arrays.", code:"int l=0, r=n-1;\nwhile(l<r){\n  int s=arr[l]+arr[r];\n  if(s==target) return {l,r};\n  else if(s<target) l++;\n  else r--;\n}" },
    { name:"Fast & Slow", desc:"Both pointers start at same side, move at different speeds.", code:"int i=0;\nfor(int j=1;j<n;j++)\n  if(arr[j]!=arr[i]) arr[++i]=arr[j];" },
    { name:"Dutch National Flag", desc:"3-way partition: 0s | 1s | 2s in one pass.", code:"int lo=0,mid=0,hi=n-1;\nwhile(mid<=hi){\n  if(arr[mid]==0) swap(arr[lo++],arr[mid++]);\n  else if(arr[mid]==1) mid++;\n  else swap(arr[mid],arr[hi--]);\n}" },
  ]},
  { id:6, emoji:"➕", title:"Prefix Sum", color:"#EC4899", concepts:[
    { name:"Build Prefix Array", desc:"prefix[i] = sum of arr[0..i]. Enables O(1) range sum queries.", code:"vector<int> pre(n);\npre[0]=arr[0];\nfor(int i=1;i<n;i++)\n  pre[i]=pre[i-1]+arr[i];\n// Sum [l..r] = pre[r] - (l>0?pre[l-1]:0)" },
    { name:"Subarray Sum = K", desc:"Use hashmap of prefix sums. O(n).", code:"unordered_map<int,int> cnt;\ncnt[0]=1; int sum=0, ans=0;\nfor(int x:arr){\n  sum+=x;\n  ans+=cnt[sum-k];\n  cnt[sum]++;\n}" },
    { name:"2D Prefix Sum", desc:"For matrix queries.", code:"pre[i][j] = arr[i][j]+pre[i-1][j]\n           +pre[i][j-1]-pre[i-1][j-1];" },
  ]},
  { id:7, emoji:"🔄", title:"Array Manipulation", color:"#6366F1", concepts:[
    { name:"Rotation", desc:"Rotate by k: reverse trick in O(n), O(1) space.", code:"rev(arr,0,n-1);\nrev(arr,0,k-1);\nrev(arr,k,n-1);" },
    { name:"Move Zeros", desc:"Move zeros to end while maintaining order.", code:"int pos=0;\nfor(int i=0;i<n;i++)\n  if(arr[i]!=0) arr[pos++]=arr[i];\nwhile(pos<n) arr[pos++]=0;" },
    { name:"Kadane's Algorithm", desc:"Maximum subarray sum. O(n), O(1). A must-know!", code:"int maxSum=arr[0], cur=arr[0];\nfor(int i=1;i<n;i++){\n  cur=max(arr[i], cur+arr[i]);\n  maxSum=max(maxSum,cur);\n}" },
  ]},
  { id:8, emoji:"🗺️", title:"HashMap with Arrays", color:"#F97316", concepts:[
    { name:"Frequency Count", desc:"Count occurrences in O(n).", code:"unordered_map<int,int> freq;\nfor(int x:arr) freq[x]++;" },
    { name:"Two Sum", desc:"Classic: find pair summing to target using hashmap.", code:"unordered_map<int,int> seen;\nfor(int i=0;i<n;i++){\n  int need=target-arr[i];\n  if(seen.count(need)) return {seen[need],i};\n  seen[arr[i]]=i;\n}" },
    { name:"Longest Consecutive Sequence", desc:"O(n) with hashset.", code:"unordered_set<int> s(arr,arr+n);\nint ans=0;\nfor(int x:s){\n  if(!s.count(x-1)){\n    int len=1;\n    while(s.count(x+len)) len++;\n    ans=max(ans,len);\n  }\n}" },
  ]},
  { id:9, emoji:"📊", title:"Matrix (2D Arrays)", color:"#14B8A6", concepts:[
    { name:"Traversal Patterns", desc:"Row-wise, column-wise, diagonal, spiral, zigzag", code:"// Spiral\nint top=0,bot=m-1,left=0,right=n-1;\nwhile(top<=bot && left<=right){\n  for(i=left;i<=right) print(mat[top][i++]);\n  top++;\n}" },
    { name:"Matrix Rotation", desc:"Rotate 90° clockwise: Transpose + Reverse each row.", code:"// Transpose\nfor(i=0;i<n;i++)\n  for(j=i+1;j<n;j++)\n    swap(mat[i][j],mat[j][i]);\n// Reverse each row\nfor(i=0;i<n;i++)\n  reverse(mat[i],mat[i]+n);" },
    { name:"Search in Sorted Matrix", desc:"Start top-right. O(m+n).", code:"int r=0, c=n-1;\nwhile(r<m && c>=0){\n  if(mat[r][c]==target) return true;\n  else if(mat[r][c]>target) c--;\n  else r++;\n}" },
  ]},
  { id:10, emoji:"🏆", title:"Advanced Patterns", color:"#EF4444", concepts:[
    { name:"Monotonic Stack", desc:"For next greater/smaller element. O(n).", code:"vector<int> res(n,-1);\nstack<int> st;\nfor(int i=0;i<n;i++){\n  while(!st.empty()&&arr[st.top()]<arr[i])\n    res[st.top()]=arr[i], st.pop();\n  st.push(i);\n}" },
    { name:"Trapping Rain Water", desc:"Two pointer approach. O(n).", code:"int l=0,r=n-1,lmax=0,rmax=0,water=0;\nwhile(l<r){\n  if(arr[l]<arr[r]){\n    lmax=max(lmax,arr[l]);\n    water+=lmax-arr[l]; l++;\n  } else {\n    rmax=max(rmax,arr[r]);\n    water+=rmax-arr[r]; r--;\n  }\n}" },
    { name:"Merge Intervals", desc:"Sort by start time, then greedily merge.", code:"sort(v.begin(),v.end());\nfor(auto [s,e]:v){\n  if(!res.empty()&&s<=res.back().second)\n    res.back().second=max(res.back().second,e);\n  else res.push_back({s,e});\n}" },
  ]},
];

const complexityData = [
  { op:"Access by index",  time:"O(1)",       space:"O(1)",     note:"Best feature of arrays!" },
  { op:"Linear Search",    time:"O(n)",       space:"O(1)",     note:"" },
  { op:"Binary Search",    time:"O(log n)",   space:"O(1)",     note:"Sorted only" },
  { op:"Insertion (end)",  time:"O(1)*",      space:"O(1)",     note:"*amortized for vector" },
  { op:"Insertion (mid)",  time:"O(n)",       space:"O(1)",     note:"Shift elements" },
  { op:"Deletion (end)",   time:"O(1)",       space:"O(1)",     note:"" },
  { op:"Deletion (mid)",   time:"O(n)",       space:"O(1)",     note:"Shift elements" },
  { op:"Merge Sort",       time:"O(n log n)", space:"O(n)",     note:"Stable" },
  { op:"Quick Sort",       time:"O(n log n)*",space:"O(log n)", note:"*avg case" },
];

const masteryRoadmap = [
  { done:true,  topic:"Arrays — Basics, Searching, Sorting" },
  { done:true,  topic:"Arrays — Sliding Window, Two Pointers" },
  { done:true,  topic:"Arrays — Prefix Sum, HashMap tricks" },
  { done:true,  topic:"Arrays — Matrix, Advanced Patterns" },
  { done:false, topic:"Strings" },
  { done:false, topic:"Linked List" },
  { done:false, topic:"Stack & Queue" },
  { done:false, topic:"Binary Search (advanced)" },
  { done:false, topic:"Trees & BST" },
  { done:false, topic:"Graphs (BFS/DFS)" },
  { done:false, topic:"Dynamic Programming" },
  { done:false, topic:"Heaps & Tries" },
];

// ─────────────────────────────────────────────
// DATA — ARRAYS & STRINGS TRACKER
// ─────────────────────────────────────────────
const trackerData = [
  { id:"traversal", label:"Traversal & Manipulation", color:"#38BDF8", icon:"🔁", type:"arrays", why:"Foundation. If you can't loop and mutate arrays in-place, nothing else works.", questions:[
    { id:"t1", name:"Reverse an Array",                     lc:"https://leetcode.com/problems/reverse-string/",                                    difficulty:"Easy",   key:"In-place swap using two pointers" },
    { id:"t2", name:"Rotate Array",                         lc:"https://leetcode.com/problems/rotate-array/",                                      difficulty:"Medium", key:"Reverse trick: reverse all → reverse first k → reverse rest" },
    { id:"t3", name:"Move Zeroes",                          lc:"https://leetcode.com/problems/move-zeroes/",                                       difficulty:"Easy",   key:"Two pointer — write pointer tracks next non-zero position" },
    { id:"t4", name:"Remove Duplicates from Sorted Array",  lc:"https://leetcode.com/problems/remove-duplicates-from-sorted-array/",               difficulty:"Easy",   key:"Slow pointer = unique boundary, fast pointer scans" },
    { id:"t5", name:"Find the Duplicate Number",            lc:"https://leetcode.com/problems/find-the-duplicate-number/",                         difficulty:"Medium", key:"Floyd's cycle detection OR index marking" },
  ]},
  { id:"twoptr", label:"Two Pointers", color:"#A78BFA", icon:"👆👆", type:"arrays", why:"Eliminates brute O(n²) to O(n). Core pattern for pair/triplet problems.", questions:[
    { id:"tp1", name:"Two Sum II (Sorted Array)",           lc:"https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/",                  difficulty:"Medium", key:"Left + right, move based on sum vs target" },
    { id:"tp2", name:"3Sum",                                lc:"https://leetcode.com/problems/3sum/",                                              difficulty:"Medium", key:"Sort + fix one element + two pointer for remaining" },
    { id:"tp3", name:"Container With Most Water",           lc:"https://leetcode.com/problems/container-with-most-water/",                         difficulty:"Medium", key:"Move the shorter wall inward — greedy" },
    { id:"tp4", name:"Sort Colors (Dutch National Flag)",   lc:"https://leetcode.com/problems/sort-colors/",                                       difficulty:"Medium", key:"3 pointers: lo/mid/hi, one pass" },
    { id:"tp5", name:"Trapping Rain Water",                 lc:"https://leetcode.com/problems/trapping-rain-water/",                               difficulty:"Hard",   key:"Two pointer tracking left max and right max" },
  ]},
  { id:"sliding", label:"Sliding Window", color:"#FB923C", icon:"🪟", type:"arrays", why:"Turns O(n²) brute force into O(n). Fixed = sum/avg of k elements. Variable = shrink when condition breaks.", questions:[
    { id:"sw1", name:"Maximum Average Subarray I",          lc:"https://leetcode.com/problems/maximum-average-subarray-i/",                        difficulty:"Easy",   key:"Fixed window of size k, slide and update sum" },
    { id:"sw2", name:"Minimum Size Subarray Sum",           lc:"https://leetcode.com/problems/minimum-size-subarray-sum/",                         difficulty:"Medium", key:"Variable window, track min length when sum >= target" },
    { id:"sw3", name:"Max Consecutive Ones III",            lc:"https://leetcode.com/problems/max-consecutive-ones-iii/",                          difficulty:"Medium", key:"Variable window — count zeros, shrink when zeros > k" },
    { id:"sw4", name:"Fruit Into Baskets",                  lc:"https://leetcode.com/problems/fruit-into-baskets/",                                difficulty:"Medium", key:"Variable window with at most 2 distinct — use hashmap" },
  ]},
  { id:"prefix", label:"Prefix Sum", color:"#34D399", icon:"➕", type:"arrays", why:"Turns repeated range-sum queries from O(n) to O(1). The hashmap combo is extremely powerful.", questions:[
    { id:"ps1", name:"Range Sum Query - Immutable",         lc:"https://leetcode.com/problems/range-sum-query-immutable/",                         difficulty:"Easy",   key:"Build prefix, answer = pre[r] - pre[l-1]" },
    { id:"ps2", name:"Subarray Sum Equals K",               lc:"https://leetcode.com/problems/subarray-sum-equals-k/",                            difficulty:"Medium", key:"prefix + hashmap: count of (prefix - k) seen so far" },
    { id:"ps3", name:"Contiguous Array",                    lc:"https://leetcode.com/problems/contiguous-array/",                                  difficulty:"Medium", key:"Treat 0 as -1, find longest subarray with sum 0" },
    { id:"ps4", name:"Product of Array Except Self",        lc:"https://leetcode.com/problems/product-of-array-except-self/",                      difficulty:"Medium", key:"Prefix product from left × suffix product from right" },
    { id:"ps5", name:"Find Pivot Index",                    lc:"https://leetcode.com/problems/find-pivot-index/",                                  difficulty:"Easy",   key:"left_sum == total - left_sum - arr[i]" },
  ]},
  { id:"binsearch", label:"Binary Search", color:"#FBBF24", icon:"🔍", type:"arrays", why:"Any 'find in sorted' or 'minimize/maximize answer' screams binary search.", questions:[
    { id:"bs1", name:"Binary Search",                       lc:"https://leetcode.com/problems/binary-search/",                                     difficulty:"Easy",   key:"Pure template: lo=0, hi=n-1, mid=(lo+hi)/2" },
    { id:"bs2", name:"Find First and Last Position",        lc:"https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/", difficulty:"Medium", key:"Two separate binary searches: first & last occurrence" },
    { id:"bs3", name:"Search in Rotated Sorted Array",      lc:"https://leetcode.com/problems/search-in-rotated-sorted-array/",                    difficulty:"Medium", key:"Check which half is sorted, eliminate accordingly" },
    { id:"bs4", name:"Koko Eating Bananas",                 lc:"https://leetcode.com/problems/koko-eating-bananas/",                               difficulty:"Medium", key:"Binary search on ANSWER (speed), not array" },
    { id:"bs5", name:"Median of Two Sorted Arrays",         lc:"https://leetcode.com/problems/median-of-two-sorted-arrays/",                       difficulty:"Hard",   key:"Binary search on partition of smaller array" },
  ]},
  { id:"hashmap", label:"HashMap / Frequency", color:"#F472B6", icon:"🗺️", type:"arrays", why:"Whenever you need to track 'seen', 'count', or 'complement' — reach for a hashmap.", questions:[
    { id:"hm1", name:"Two Sum",                             lc:"https://leetcode.com/problems/two-sum/",                                           difficulty:"Easy",   key:"Store complement in map, check if current exists" },
    { id:"hm2", name:"Majority Element",                    lc:"https://leetcode.com/problems/majority-element/",                                  difficulty:"Easy",   key:"Frequency map OR Boyer-Moore voting algorithm" },
    { id:"hm3", name:"Longest Consecutive Sequence",        lc:"https://leetcode.com/problems/longest-consecutive-sequence/",                      difficulty:"Medium", key:"HashSet: only start counting from sequence beginners (x-1 not in set)" },
    { id:"hm4", name:"Group Anagrams",                      lc:"https://leetcode.com/problems/group-anagrams/",                                    difficulty:"Medium", key:"Sort each string as key, group same keys together" },
    { id:"hm5", name:"Top K Frequent Elements",             lc:"https://leetcode.com/problems/top-k-frequent-elements/",                           difficulty:"Medium", key:"Frequency map + bucket sort by frequency" },
  ]},
  { id:"kadane", label:"Kadane's Algorithm", color:"#EF4444", icon:"📈", type:"arrays", why:"Max subarray and all its variants. Once you see the 'extend or restart' logic, you'll never forget it.", questions:[
    { id:"ka1", name:"Maximum Subarray",                    lc:"https://leetcode.com/problems/maximum-subarray/",                                  difficulty:"Medium", key:"cur = max(arr[i], cur + arr[i]) — the classic Kadane's" },
    { id:"ka2", name:"Maximum Product Subarray",            lc:"https://leetcode.com/problems/maximum-product-subarray/",                          difficulty:"Medium", key:"Track both max AND min (negative × negative = positive)" },
    { id:"ka3", name:"Best Time to Buy and Sell Stock",     lc:"https://leetcode.com/problems/best-time-to-buy-and-sell-stock/",                   difficulty:"Easy",   key:"Track min price seen so far, update max profit" },
    { id:"ka4", name:"Maximum Sum Circular Subarray",       lc:"https://leetcode.com/problems/maximum-sum-circular-subarray/",                     difficulty:"Medium", key:"max(normal kadane, total_sum - min_subarray_sum)" },
  ]},
  { id:"sorting", label:"Sorting-Based", color:"#818CF8", icon:"↕️", type:"arrays", why:"Sorting unlocks easy two-pointer, greedy, and duplicate-detection solutions.", questions:[
    { id:"so1", name:"Merge Intervals",                     lc:"https://leetcode.com/problems/merge-intervals/",                                   difficulty:"Medium", key:"Sort by start, merge if overlap with last in result" },
    { id:"so2", name:"Insert Interval",                     lc:"https://leetcode.com/problems/insert-interval/",                                   difficulty:"Medium", key:"3 phases: before overlap, merge overlap, after overlap" },
    { id:"so3", name:"Largest Number",                      lc:"https://leetcode.com/problems/largest-number/",                                    difficulty:"Medium", key:"Custom sort: compare ab vs ba as strings" },
    { id:"so4", name:"Meeting Rooms II",                    lc:"https://leetcode.com/problems/meeting-rooms-ii/",                                  difficulty:"Medium", key:"Sort + min-heap tracking end times of active meetings" },
  ]},
  { id:"strbasic", label:"String Basics", color:"#2DD4BF", icon:"📝", type:"strings", why:"Same as array traversal but with character logic. Palindromes, reversals, case-changes live here.", questions:[
    { id:"sb1", name:"Valid Palindrome",                    lc:"https://leetcode.com/problems/valid-palindrome/",                                  difficulty:"Easy",   key:"Two pointers, skip non-alphanumeric, compare chars" },
    { id:"sb2", name:"Reverse Words in a String",           lc:"https://leetcode.com/problems/reverse-words-in-a-string/",                        difficulty:"Medium", key:"Split by spaces, reverse list, join — handle extra spaces" },
    { id:"sb3", name:"Longest Common Prefix",               lc:"https://leetcode.com/problems/longest-common-prefix/",                            difficulty:"Easy",   key:"Compare character by character across all strings" },
    { id:"sb4", name:"String to Integer (atoi)",            lc:"https://leetcode.com/problems/string-to-integer-atoi/",                           difficulty:"Medium", key:"Handle whitespace, sign, digits, overflow carefully" },
  ]},
  { id:"strtwoptr", label:"Two Pointers on Strings", color:"#C084FC", icon:"👆📝", type:"strings", why:"Same two-pointer logic from arrays applied to characters.", questions:[
    { id:"stp1", name:"Longest Palindromic Substring",      lc:"https://leetcode.com/problems/longest-palindromic-substring/",                    difficulty:"Medium", key:"Expand around center for each index — O(n²)" },
    { id:"stp2", name:"Valid Palindrome II",                 lc:"https://leetcode.com/problems/valid-palindrome-ii/",                              difficulty:"Easy",   key:"On mismatch, try skipping left OR right, check both" },
    { id:"stp3", name:"Is Subsequence",                     lc:"https://leetcode.com/problems/is-subsequence/",                                   difficulty:"Easy",   key:"Two pointers on s and t, advance s-pointer on match" },
  ]},
  { id:"strslide", label:"Sliding Window on Strings", color:"#FB923C", icon:"🪟📝", type:"strings", why:"'Longest substring with condition' = sliding window 100% of the time.", questions:[
    { id:"ss1", name:"Longest Substring Without Repeating Chars", lc:"https://leetcode.com/problems/longest-substring-without-repeating-characters/", difficulty:"Medium", key:"Variable window + hashmap/set to track characters" },
    { id:"ss2", name:"Minimum Window Substring",            lc:"https://leetcode.com/problems/minimum-window-substring/",                         difficulty:"Hard",   key:"Variable window + freq map + 'formed' counter trick" },
    { id:"ss3", name:"Longest Repeating Character Replacement", lc:"https://leetcode.com/problems/longest-repeating-character-replacement/",      difficulty:"Medium", key:"Window size - maxFreq <= k, shrink otherwise" },
    { id:"ss4", name:"Permutation in String",               lc:"https://leetcode.com/problems/permutation-in-string/",                            difficulty:"Medium", key:"Fixed window of size len(s1), compare char frequencies" },
    { id:"ss5", name:"Find All Anagrams in String",         lc:"https://leetcode.com/problems/find-all-anagrams-in-a-string/",                    difficulty:"Medium", key:"Same as permutation but collect all valid start indices" },
  ]},
  { id:"strhash", label:"HashMap on Strings", color:"#F472B6", icon:"🗺️📝", type:"strings", why:"Anagram detection, character frequency comparison.", questions:[
    { id:"sh1", name:"Valid Anagram",                       lc:"https://leetcode.com/problems/valid-anagram/",                                    difficulty:"Easy",   key:"Frequency count both strings, compare maps" },
    { id:"sh2", name:"Ransom Note",                         lc:"https://leetcode.com/problems/ransom-note/",                                      difficulty:"Easy",   key:"Count magazine chars, check if note can be formed" },
    { id:"sh3", name:"Word Pattern",                        lc:"https://leetcode.com/problems/word-pattern/",                                     difficulty:"Easy",   key:"Two-way mapping: pattern↔word must be bijection" },
    { id:"sh4", name:"First Unique Character in String",    lc:"https://leetcode.com/problems/first-unique-character-in-a-string/",               difficulty:"Easy",   key:"Freq count, then find first with count == 1" },
  ]},
  { id:"encode", label:"Encoding / Compression", color:"#FCD34D", icon:"🗜️", type:"strings", why:"Tests your ability to read & write characters systematically.", questions:[
    { id:"en1", name:"String Compression",                  lc:"https://leetcode.com/problems/string-compression/",                               difficulty:"Medium", key:"Two pointer: read pointer scans, write pointer compresses in-place" },
    { id:"en2", name:"Decode String",                       lc:"https://leetcode.com/problems/decode-string/",                                    difficulty:"Medium", key:"Stack-based: push current string & count on '[', pop on ']'" },
    { id:"en3", name:"Roman to Integer",                    lc:"https://leetcode.com/problems/roman-to-integer/",                                 difficulty:"Easy",   key:"If current < next, subtract it, else add it" },
  ]},
];

// ─────────────────────────────────────────────
// DATA — 150 ROADMAP TRACKER
// ─────────────────────────────────────────────
const PHASE_META = [
  { id:1, emoji:"🪟", title:"Arrays + Sliding Window", color:"#F97316", goal:"Sliding window & two pointer problems should feel trivial." },
  { id:2, emoji:"🔍", title:"Binary Search + Greedy",  color:"#3B82F6", goal:"Binary search pattern recognition becomes instant." },
  { id:3, emoji:"🌿", title:"Backtracking + Recursion", color:"#22C55E", goal:"Backtracking becomes natural recursion tree thinking." },
  { id:4, emoji:"📊", title:"Dynamic Programming",      color:"#A855F7", goal:"DP states become intuitive." },
  { id:5, emoji:"🗺️", title:"Graphs + Advanced",        color:"#EC4899", goal:"Full interview readiness unlocked." },
];

const roadmapData = [
  { phase:1, sections:[
    { id:"r1_core", label:"Core Problems", icon:"⚡", questions:[
      { id:"r1_1",  name:"Maximum Subarray",                          lc:"https://leetcode.com/problems/maximum-subarray/",                              diff:"Medium", key:"Kadane's: cur = max(nums[i], cur+nums[i])" },
      { id:"r1_2",  name:"Best Time to Buy and Sell Stock",           lc:"https://leetcode.com/problems/best-time-to-buy-and-sell-stock/",              diff:"Easy",   key:"Track min so far, update max profit" },
      { id:"r1_3",  name:"Longest Substring Without Repeating Chars", lc:"https://leetcode.com/problems/longest-substring-without-repeating-characters/", diff:"Medium", key:"Sliding window + set, shrink on duplicate" },
      { id:"r1_4",  name:"Longest Repeating Character Replacement",   lc:"https://leetcode.com/problems/longest-repeating-character-replacement/",      diff:"Medium", key:"Window valid if size - maxFreq <= k" },
      { id:"r1_5",  name:"Max Consecutive Ones III",                  lc:"https://leetcode.com/problems/max-consecutive-ones-iii/",                     diff:"Medium", key:"Variable window, zeros count <= k" },
      { id:"r1_6",  name:"Minimum Size Subarray Sum",                 lc:"https://leetcode.com/problems/minimum-size-subarray-sum/",                    diff:"Medium", key:"Shrink window when sum >= target" },
      { id:"r1_7",  name:"Permutation in String",                     lc:"https://leetcode.com/problems/permutation-in-string/",                        diff:"Medium", key:"Fixed window size len(s1), compare freq maps" },
      { id:"r1_8",  name:"Find All Anagrams in a String",             lc:"https://leetcode.com/problems/find-all-anagrams-in-a-string/",                diff:"Medium", key:"Collect all valid window start indices" },
      { id:"r1_9",  name:"Subarray Product Less Than K",              lc:"https://leetcode.com/problems/subarray-product-less-than-k/",                 diff:"Medium", key:"Divide out left when product >= k" },
      { id:"r1_10", name:"Maximum Average Subarray I",                lc:"https://leetcode.com/problems/maximum-average-subarray-i/",                   diff:"Easy",   key:"Fixed window size k" },
    ]},
    { id:"r1_hard", label:"Harder Window", icon:"🔥", questions:[
      { id:"r1_11", name:"Minimum Window Substring",                  lc:"https://leetcode.com/problems/minimum-window-substring/",                     diff:"Hard",   key:"Freq map + formed counter trick" },
      { id:"r1_12", name:"Sliding Window Maximum",                    lc:"https://leetcode.com/problems/sliding-window-maximum/",                       diff:"Hard",   key:"Monotonic deque, front = window max" },
      { id:"r1_13", name:"Fruit Into Baskets",                        lc:"https://leetcode.com/problems/fruit-into-baskets/",                           diff:"Medium", key:"At most 2 distinct — variable window" },
      { id:"r1_14", name:"Count Number of Nice Subarrays",            lc:"https://leetcode.com/problems/count-number-of-nice-subarrays/",               diff:"Medium", key:"Prefix sum of odd counts" },
      { id:"r1_15", name:"Binary Subarrays With Sum",                 lc:"https://leetcode.com/problems/binary-subarrays-with-sum/",                    diff:"Medium", key:"Prefix sum + hashmap" },
    ]},
    { id:"r1_prefix", label:"Prefix Sum + Window", icon:"➕", questions:[
      { id:"r1_16", name:"Subarray Sum Equals K",                     lc:"https://leetcode.com/problems/subarray-sum-equals-k/",                        diff:"Medium", key:"prefix + hashmap: count of (prefix - k)" },
      { id:"r1_17", name:"Continuous Subarray Sum",                   lc:"https://leetcode.com/problems/continuous-subarray-sum/",                      diff:"Medium", key:"prefix mod k: store first index of each remainder" },
      { id:"r1_18", name:"Maximum Size Subarray Sum Equals K",        lc:"https://leetcode.com/problems/maximum-size-subarray-sum-equals-k/",           diff:"Medium", key:"Prefix sum + hashmap storing first index" },
      { id:"r1_19", name:"Range Sum Query",                           lc:"https://leetcode.com/problems/range-sum-query-immutable/",                    diff:"Easy",   key:"prefix[r+1] - prefix[l]" },
      { id:"r1_20", name:"Product of Array Except Self",              lc:"https://leetcode.com/problems/product-of-array-except-self/",                 diff:"Medium", key:"Left product array × right product pass" },
    ]},
    { id:"r1_twoptr", label:"Two Pointer Extensions", icon:"👆👆", questions:[
      { id:"r1_21", name:"Container With Most Water",                 lc:"https://leetcode.com/problems/container-with-most-water/",                    diff:"Medium", key:"Move shorter wall inward" },
      { id:"r1_22", name:"Trapping Rain Water",                       lc:"https://leetcode.com/problems/trapping-rain-water/",                          diff:"Hard",   key:"Two pointers tracking lmax and rmax" },
      { id:"r1_23", name:"Move Zeroes",                               lc:"https://leetcode.com/problems/move-zeroes/",                                  diff:"Easy",   key:"Write pointer tracks non-zero position" },
      { id:"r1_24", name:"Remove Duplicates from Sorted Array",       lc:"https://leetcode.com/problems/remove-duplicates-from-sorted-array/",          diff:"Easy",   key:"Slow = unique boundary, fast scans ahead" },
      { id:"r1_25", name:"Squares of a Sorted Array",                 lc:"https://leetcode.com/problems/squares-of-a-sorted-array/",                   diff:"Easy",   key:"Two pointers from ends, fill result from back" },
    ]},
    { id:"r1_practice", label:"Practice Level", icon:"🎯", questions:[
      { id:"r1_26", name:"3Sum",                                       lc:"https://leetcode.com/problems/3sum/",                                         diff:"Medium", key:"Sort + fix one + two pointer, skip duplicates" },
      { id:"r1_27", name:"4Sum",                                       lc:"https://leetcode.com/problems/4sum/",                                         diff:"Medium", key:"Two nested loops + two pointer" },
      { id:"r1_28", name:"Partition Labels",                           lc:"https://leetcode.com/problems/partition-labels/",                             diff:"Medium", key:"Last occurrence map + greedy extend window" },
      { id:"r1_29", name:"Sort Colors",                                lc:"https://leetcode.com/problems/sort-colors/",                                  diff:"Medium", key:"Dutch National Flag — 3 pointer one pass" },
      { id:"r1_30", name:"Next Permutation",                           lc:"https://leetcode.com/problems/next-permutation/",                             diff:"Medium", key:"Find dip, find next larger, swap, reverse suffix" },
    ]},
  ]},
  { phase:2, sections:[
    { id:"r2_bsbasic", label:"Binary Search Basics", icon:"🔍", questions:[
      { id:"r2_1",  name:"Binary Search",                              lc:"https://leetcode.com/problems/binary-search/",                                diff:"Easy",   key:"Template: lo=0, hi=n-1, mid=(lo+hi)/2" },
      { id:"r2_2",  name:"Search Insert Position",                     lc:"https://leetcode.com/problems/search-insert-position/",                       diff:"Easy",   key:"Return lo after loop — insertion point" },
      { id:"r2_3",  name:"First Bad Version",                          lc:"https://leetcode.com/problems/first-bad-version/",                            diff:"Easy",   key:"Binary search on answer: first true" },
      { id:"r2_4",  name:"Find Peak Element",                          lc:"https://leetcode.com/problems/find-peak-element/",                            diff:"Medium", key:"Go towards larger neighbour" },
      { id:"r2_5",  name:"Search in Rotated Sorted Array",             lc:"https://leetcode.com/problems/search-in-rotated-sorted-array/",               diff:"Medium", key:"Check which half is sorted, eliminate" },
    ]},
    { id:"r2_bsadv", label:"Binary Search Advanced", icon:"🔥", questions:[
      { id:"r2_6",  name:"Find Minimum in Rotated Sorted Array",       lc:"https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/",         diff:"Medium", key:"Pivot is where arr[mid] > arr[right]" },
      { id:"r2_7",  name:"Koko Eating Bananas",                        lc:"https://leetcode.com/problems/koko-eating-bananas/",                          diff:"Medium", key:"BS on answer: minimum valid speed" },
      { id:"r2_8",  name:"Capacity to Ship Packages Within D Days",    lc:"https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/",      diff:"Medium", key:"BS on capacity, check if feasible" },
      { id:"r2_9",  name:"Split Array Largest Sum",                    lc:"https://leetcode.com/problems/split-array-largest-sum/",                      diff:"Hard",   key:"BS on answer: minimize the maximum" },
      { id:"r2_10", name:"Median of Two Sorted Arrays",                lc:"https://leetcode.com/problems/median-of-two-sorted-arrays/",                  diff:"Hard",   key:"BS on partition of smaller array" },
    ]},
    { id:"r2_greedy", label:"Greedy Core", icon:"⚡", questions:[
      { id:"r2_11", name:"Jump Game",                                  lc:"https://leetcode.com/problems/jump-game/",                                    diff:"Medium", key:"Track max reachable index" },
      { id:"r2_12", name:"Jump Game II",                               lc:"https://leetcode.com/problems/jump-game-ii/",                                 diff:"Medium", key:"Greedy: jump when at current boundary" },
      { id:"r2_13", name:"Gas Station",                                lc:"https://leetcode.com/problems/gas-station/",                                  diff:"Medium", key:"If total gas >= cost, solution exists; start where tank < 0" },
      { id:"r2_14", name:"Task Scheduler",                             lc:"https://leetcode.com/problems/task-scheduler/",                               diff:"Medium", key:"Most frequent task determines idle slots" },
      { id:"r2_15", name:"Candy",                                      lc:"https://leetcode.com/problems/candy/",                                        diff:"Hard",   key:"Two pass: left-to-right, right-to-left" },
    ]},
    { id:"r2_interval", label:"Interval Greedy", icon:"📅", questions:[
      { id:"r2_16", name:"Merge Intervals",                            lc:"https://leetcode.com/problems/merge-intervals/",                              diff:"Medium", key:"Sort by start, merge overlapping" },
      { id:"r2_17", name:"Insert Interval",                            lc:"https://leetcode.com/problems/insert-interval/",                              diff:"Medium", key:"3 phases: before, overlap, after" },
      { id:"r2_18", name:"Non-Overlapping Intervals",                  lc:"https://leetcode.com/problems/non-overlapping-intervals/",                    diff:"Medium", key:"Sort by end, greedily keep earliest end" },
      { id:"r2_19", name:"Meeting Rooms",                              lc:"https://leetcode.com/problems/meeting-rooms/",                                diff:"Easy",   key:"Sort by start, check adjacent overlap" },
      { id:"r2_20", name:"Meeting Rooms II",                           lc:"https://leetcode.com/problems/meeting-rooms-ii/",                             diff:"Medium", key:"Min-heap of end times, count active rooms" },
    ]},
    { id:"r2_advgreedy", label:"Advanced Greedy", icon:"🏆", questions:[
      { id:"r2_21", name:"Partition Labels",                           lc:"https://leetcode.com/problems/partition-labels/",                             diff:"Medium", key:"Last occurrence + greedy window extension" },
      { id:"r2_22", name:"Reorganize String",                          lc:"https://leetcode.com/problems/reorganize-string/",                            diff:"Medium", key:"Max-heap, interleave most frequent chars" },
      { id:"r2_23", name:"Queue Reconstruction by Height",             lc:"https://leetcode.com/problems/queue-reconstruction-by-height/",               diff:"Medium", key:"Sort tall first, insert by k position" },
      { id:"r2_24", name:"Minimum Number of Arrows to Burst Balloons", lc:"https://leetcode.com/problems/minimum-number-of-arrows-to-burst-balloons/",   diff:"Medium", key:"Sort by end, shoot at end of current balloon" },
      { id:"r2_25", name:"Hand of Straights",                         lc:"https://leetcode.com/problems/hand-of-straights/",                            diff:"Medium", key:"Sort + greedy consume groups with ordered map" },
    ]},
    { id:"r2_practice", label:"Practice", icon:"🎯", questions:[
      { id:"r2_26", name:"Largest Number",                             lc:"https://leetcode.com/problems/largest-number/",                               diff:"Medium", key:"Custom sort: compare ab vs ba as strings" },
      { id:"r2_27", name:"Wiggle Subsequence",                         lc:"https://leetcode.com/problems/wiggle-subsequence/",                           diff:"Medium", key:"Count direction changes greedily" },
      { id:"r2_28", name:"Maximum Units on a Truck",                   lc:"https://leetcode.com/problems/maximum-units-on-a-truck/",                     diff:"Easy",   key:"Sort by units desc, fill greedily" },
      { id:"r2_29", name:"Boats to Save People",                       lc:"https://leetcode.com/problems/boats-to-save-people/",                         diff:"Medium", key:"Sort, two pointer: heaviest + lightest" },
      { id:"r2_30", name:"Eliminate Maximum Number of Monsters",       lc:"https://leetcode.com/problems/eliminate-maximum-number-of-monsters/",         diff:"Medium", key:"Compute arrival times, sort, check greedily" },
    ]},
  ]},
  { phase:3, sections:[
    { id:"r3_basic", label:"Basic Backtracking", icon:"🌱", questions:[
      { id:"r3_1",  name:"Subsets",                                    lc:"https://leetcode.com/problems/subsets/",                                      diff:"Medium", key:"Include or skip each element — 2^n subsets" },
      { id:"r3_2",  name:"Subsets II",                                 lc:"https://leetcode.com/problems/subsets-ii/",                                   diff:"Medium", key:"Sort + skip duplicates at same recursion level" },
      { id:"r3_3",  name:"Permutations",                               lc:"https://leetcode.com/problems/permutations/",                                 diff:"Medium", key:"Swap in-place or use visited array" },
      { id:"r3_4",  name:"Permutations II",                            lc:"https://leetcode.com/problems/permutations-ii/",                              diff:"Medium", key:"Sort + skip same element at same position" },
      { id:"r3_5",  name:"Combination Sum",                            lc:"https://leetcode.com/problems/combination-sum/",                              diff:"Medium", key:"Reuse allowed: don't increment start index" },
    ]},
    { id:"r3_medium", label:"Medium Backtracking", icon:"🌿", questions:[
      { id:"r3_6",  name:"Combination Sum II",                         lc:"https://leetcode.com/problems/combination-sum-ii/",                           diff:"Medium", key:"Sort + skip duplicates at same level" },
      { id:"r3_7",  name:"Combination Sum III",                        lc:"https://leetcode.com/problems/combination-sum-iii/",                          diff:"Medium", key:"Pick k numbers 1-9 summing to n" },
      { id:"r3_8",  name:"Letter Combinations of a Phone Number",      lc:"https://leetcode.com/problems/letter-combinations-of-a-phone-number/",        diff:"Medium", key:"Map digit to chars, backtrack through each" },
      { id:"r3_9",  name:"Generate Parentheses",                       lc:"https://leetcode.com/problems/generate-parentheses/",                         diff:"Medium", key:"Add '(' if open < n, ')' if close < open" },
      { id:"r3_10", name:"Palindrome Partitioning",                    lc:"https://leetcode.com/problems/palindrome-partitioning/",                      diff:"Medium", key:"Try every prefix, recurse if palindrome" },
    ]},
    { id:"r3_hard", label:"Harder", icon:"🔥", questions:[
      { id:"r3_11", name:"N Queens",                                   lc:"https://leetcode.com/problems/n-queens/",                                     diff:"Hard",   key:"Track cols, diags — place row by row" },
      { id:"r3_12", name:"N Queens II",                                lc:"https://leetcode.com/problems/n-queens-ii/",                                  diff:"Hard",   key:"Count solutions only, same logic" },
      { id:"r3_13", name:"Word Search",                                lc:"https://leetcode.com/problems/word-search/",                                  diff:"Medium", key:"DFS + mark visited, unmark on backtrack" },
      { id:"r3_14", name:"Restore IP Addresses",                       lc:"https://leetcode.com/problems/restore-ip-addresses/",                         diff:"Medium", key:"Try 1-3 digits per octet, prune invalid" },
      { id:"r3_15", name:"Partition to K Equal Sum Subsets",           lc:"https://leetcode.com/problems/partition-to-k-equal-subsets/",                 diff:"Medium", key:"DFS fill k buckets, prune early" },
    ]},
    { id:"r3_tree", label:"Tree Recursion", icon:"🌲", questions:[
      { id:"r3_16", name:"Path Sum",                                   lc:"https://leetcode.com/problems/path-sum/",                                     diff:"Easy",   key:"Subtract node value, check leaf" },
      { id:"r3_17", name:"Path Sum II",                                lc:"https://leetcode.com/problems/path-sum-ii/",                                  diff:"Medium", key:"Collect path on DFS, backtrack on return" },
      { id:"r3_18", name:"Binary Tree Paths",                          lc:"https://leetcode.com/problems/binary-tree-paths/",                            diff:"Easy",   key:"DFS accumulating path string" },
      { id:"r3_19", name:"Flatten Binary Tree to Linked List",         lc:"https://leetcode.com/problems/flatten-binary-tree-to-linked-list/",           diff:"Medium", key:"Preorder: right = left subtree, recurse" },
      { id:"r3_20", name:"Lowest Common Ancestor of BST",              lc:"https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/", diff:"Medium", key:"Both > node → go right; both < → go left" },
    ]},
    { id:"r3_practice", label:"Practice", icon:"🎯", questions:[
      { id:"r3_21", name:"Sudoku Solver",                              lc:"https://leetcode.com/problems/sudoku-solver/",                                diff:"Hard",   key:"Try 1-9 in empty cell, prune with constraints" },
      { id:"r3_22", name:"Word Search II",                             lc:"https://leetcode.com/problems/word-search-ii/",                               diff:"Hard",   key:"Trie + DFS on grid" },
      { id:"r3_23", name:"Expression Add Operators",                   lc:"https://leetcode.com/problems/expression-add-operators/",                     diff:"Hard",   key:"Track value and last multiplied for * undo" },
      { id:"r3_24", name:"Beautiful Arrangement",                      lc:"https://leetcode.com/problems/beautiful-arrangement/",                        diff:"Medium", key:"Backtrack positions, check divisibility" },
      { id:"r3_25", name:"Split String Into Fibonacci",                lc:"https://leetcode.com/problems/split-array-into-fibonacci-sequence/",          diff:"Medium", key:"Backtrack with sum check, handle overflow" },
    ]},
    { id:"r3_challenge", label:"Challenge", icon:"💀", questions:[
      { id:"r3_26", name:"Max Length of Concatenated String w/ Unique Chars", lc:"https://leetcode.com/problems/maximum-length-of-a-concatenated-string-with-unique-characters/", diff:"Medium", key:"Bitmask for char set, backtrack through candidates" },
      { id:"r3_27", name:"Restore Array From Adjacent Pairs",          lc:"https://leetcode.com/problems/restore-the-array-from-adjacent-pairs/",        diff:"Medium", key:"Build graph, start from degree-1 node" },
      { id:"r3_28", name:"Construct Distanced Sequence",               lc:"https://leetcode.com/problems/construct-the-lexicographically-largest-numeric-string/", diff:"Hard", key:"Try largest first, backtrack if stuck" },
      { id:"r3_29", name:"Combinations",                               lc:"https://leetcode.com/problems/combinations/",                                 diff:"Medium", key:"Choose k from n, increment start each level" },
      { id:"r3_30", name:"Increasing Subsequences",                    lc:"https://leetcode.com/problems/non-decreasing-subsequences/",                  diff:"Medium", key:"Set to avoid same-level duplicates" },
    ]},
  ]},
  { phase:4, sections:[
    { id:"r4_basics", label:"DP Basics", icon:"🧱", questions:[
      { id:"r4_1",  name:"Climbing Stairs",                            lc:"https://leetcode.com/problems/climbing-stairs/",                              diff:"Easy",   key:"dp[i] = dp[i-1] + dp[i-2] — Fibonacci" },
      { id:"r4_2",  name:"House Robber",                               lc:"https://leetcode.com/problems/house-robber/",                                 diff:"Medium", key:"dp[i] = max(dp[i-1], dp[i-2] + nums[i])" },
      { id:"r4_3",  name:"House Robber II",                            lc:"https://leetcode.com/problems/house-robber-ii/",                              diff:"Medium", key:"Two passes: skip first or skip last" },
      { id:"r4_4",  name:"Coin Change",                                lc:"https://leetcode.com/problems/coin-change/",                                  diff:"Medium", key:"dp[i] = min(dp[i - coin] + 1)" },
      { id:"r4_5",  name:"Coin Change II",                             lc:"https://leetcode.com/problems/coin-change-ii/",                               diff:"Medium", key:"Unbounded knapsack: dp[i] += dp[i-coin]" },
    ]},
    { id:"r4_subseq", label:"Subsequence DP", icon:"🔗", questions:[
      { id:"r4_6",  name:"Longest Increasing Subsequence",             lc:"https://leetcode.com/problems/longest-increasing-subsequence/",               diff:"Medium", key:"O(n log n): patience sorting with tails array" },
      { id:"r4_7",  name:"Longest Common Subsequence",                 lc:"https://leetcode.com/problems/longest-common-subsequence/",                   diff:"Medium", key:"dp[i][j]: match = diagonal+1, else max(up,left)" },
      { id:"r4_8",  name:"Edit Distance",                              lc:"https://leetcode.com/problems/edit-distance/",                                diff:"Medium", key:"dp[i][j]: match = dp[i-1][j-1], else 1+min(3)" },
      { id:"r4_9",  name:"Longest Palindromic Substring",              lc:"https://leetcode.com/problems/longest-palindromic-substring/",                diff:"Medium", key:"Expand around center O(n²) or DP table" },
      { id:"r4_10", name:"Longest Palindromic Subsequence",            lc:"https://leetcode.com/problems/longest-palindromic-subsequence/",              diff:"Medium", key:"LCS of string with its reverse" },
    ]},
    { id:"r4_knapsack", label:"Knapsack", icon:"🎒", questions:[
      { id:"r4_11", name:"Partition Equal Subset Sum",                 lc:"https://leetcode.com/problems/partition-equal-subset-sum/",                   diff:"Medium", key:"0/1 knapsack: can we reach sum/2?" },
      { id:"r4_12", name:"Target Sum",                                 lc:"https://leetcode.com/problems/target-sum/",                                   diff:"Medium", key:"dp[sum] = ways to reach sum" },
      { id:"r4_13", name:"Last Stone Weight II",                       lc:"https://leetcode.com/problems/last-stone-weight-ii/",                         diff:"Medium", key:"Partition into two groups, minimize difference" },
      { id:"r4_14", name:"Ones and Zeroes",                            lc:"https://leetcode.com/problems/ones-and-zeroes/",                              diff:"Medium", key:"2D 0/1 knapsack: dp[i][j] = max strings" },
      { id:"r4_15", name:"Perfect Squares",                            lc:"https://leetcode.com/problems/perfect-squares/",                              diff:"Medium", key:"Coin change variant with perfect squares" },
    ]},
    { id:"r4_grid", label:"Grid DP", icon:"📊", questions:[
      { id:"r4_16", name:"Unique Paths",                               lc:"https://leetcode.com/problems/unique-paths/",                                 diff:"Medium", key:"dp[i][j] = dp[i-1][j] + dp[i][j-1]" },
      { id:"r4_17", name:"Unique Paths II",                            lc:"https://leetcode.com/problems/unique-paths-ii/",                              diff:"Medium", key:"Set dp[obstacle] = 0" },
      { id:"r4_18", name:"Minimum Path Sum",                           lc:"https://leetcode.com/problems/minimum-path-sum/",                             diff:"Medium", key:"dp[i][j] = grid[i][j] + min(up, left)" },
      { id:"r4_19", name:"Dungeon Game",                               lc:"https://leetcode.com/problems/dungeon-game/",                                 diff:"Hard",   key:"Reverse DP from bottom-right to top-left" },
      { id:"r4_20", name:"Cherry Pickup",                              lc:"https://leetcode.com/problems/cherry-pickup/",                                diff:"Hard",   key:"Two simultaneous paths, 3D DP" },
    ]},
    { id:"r4_hard", label:"Hard DP", icon:"💀", questions:[
      { id:"r4_21", name:"Burst Balloons",                             lc:"https://leetcode.com/problems/burst-balloons/",                               diff:"Hard",   key:"Interval DP: think of last balloon burst" },
      { id:"r4_22", name:"Word Break",                                 lc:"https://leetcode.com/problems/word-break/",                                   diff:"Medium", key:"dp[i] = true if dp[j] && s[j..i] in dict" },
      { id:"r4_23", name:"Word Break II",                              lc:"https://leetcode.com/problems/word-break-ii/",                                diff:"Hard",   key:"Backtrack with memoization" },
      { id:"r4_24", name:"Decode Ways",                                lc:"https://leetcode.com/problems/decode-ways/",                                  diff:"Medium", key:"dp[i] depends on 1-digit and 2-digit endings" },
      { id:"r4_25", name:"Distinct Subsequences",                      lc:"https://leetcode.com/problems/distinct-subsequences/",                        diff:"Hard",   key:"dp[i][j]: match adds dp[i-1][j-1]" },
    ]},
    { id:"r4_practice", label:"Practice", icon:"🎯", questions:[
      { id:"r4_26", name:"Maximum Product Subarray",                   lc:"https://leetcode.com/problems/maximum-product-subarray/",                     diff:"Medium", key:"Track max AND min (negatives flip sign)" },
      { id:"r4_27", name:"Best Time to Buy Stock III",                 lc:"https://leetcode.com/problems/best-time-to-buy-and-sell-stock-iii/",          diff:"Hard",   key:"At most 2 transactions — 4 state variables" },
      { id:"r4_28", name:"Best Time to Buy Stock IV",                  lc:"https://leetcode.com/problems/best-time-to-buy-and-sell-stock-iv/",           diff:"Hard",   key:"At most k transactions — 2D DP" },
      { id:"r4_29", name:"Maximum Length of Repeated Subarray",        lc:"https://leetcode.com/problems/maximum-length-of-repeated-subarray/",          diff:"Medium", key:"2D DP: dp[i][j] = length ending at i,j" },
      { id:"r4_30", name:"Delete and Earn",                            lc:"https://leetcode.com/problems/delete-and-earn/",                              diff:"Medium", key:"Reduce to House Robber on value buckets" },
    ]},
  ]},
  { phase:5, sections:[
    { id:"r5_bfs", label:"BFS", icon:"🌊", questions:[
      { id:"r5_1",  name:"Number of Islands",                          lc:"https://leetcode.com/problems/number-of-islands/",                            diff:"Medium", key:"BFS/DFS flood fill, count triggers" },
      { id:"r5_2",  name:"Rotting Oranges",                            lc:"https://leetcode.com/problems/rotting-oranges/",                              diff:"Medium", key:"Multi-source BFS from all rotten oranges" },
      { id:"r5_3",  name:"Walls and Gates",                            lc:"https://leetcode.com/problems/walls-and-gates/",                              diff:"Medium", key:"Multi-source BFS from all gates" },
      { id:"r5_4",  name:"Shortest Path in Binary Matrix",             lc:"https://leetcode.com/problems/shortest-path-in-binary-matrix/",               diff:"Medium", key:"BFS level-by-level, 8 directions" },
      { id:"r5_5",  name:"Word Ladder",                                lc:"https://leetcode.com/problems/word-ladder/",                                  diff:"Hard",   key:"BFS on word graph, change one char at a time" },
    ]},
    { id:"r5_dfs", label:"DFS", icon:"🌿", questions:[
      { id:"r5_6",  name:"Course Schedule",                            lc:"https://leetcode.com/problems/course-schedule/",                              diff:"Medium", key:"Cycle detection in directed graph" },
      { id:"r5_7",  name:"Course Schedule II",                         lc:"https://leetcode.com/problems/course-schedule-ii/",                           diff:"Medium", key:"Topological sort with Kahn's algorithm" },
      { id:"r5_8",  name:"Clone Graph",                                lc:"https://leetcode.com/problems/clone-graph/",                                  diff:"Medium", key:"DFS with hashmap: original → clone" },
      { id:"r5_9",  name:"Pacific Atlantic Water Flow",                lc:"https://leetcode.com/problems/pacific-atlantic-water-flow/",                  diff:"Medium", key:"Reverse BFS/DFS from each ocean inward" },
      { id:"r5_10", name:"Surrounded Regions",                         lc:"https://leetcode.com/problems/surrounded-regions/",                           diff:"Medium", key:"DFS from border O's, mark safe, flip rest" },
    ]},
    { id:"r5_uf", label:"Union Find", icon:"🤝", questions:[
      { id:"r5_11", name:"Number of Connected Components",             lc:"https://leetcode.com/problems/number-of-connected-components-in-an-undirected-graph/", diff:"Medium", key:"Union find with path compression + rank" },
      { id:"r5_12", name:"Redundant Connection",                       lc:"https://leetcode.com/problems/redundant-connection/",                         diff:"Medium", key:"Edge that connects same component = redundant" },
      { id:"r5_13", name:"Accounts Merge",                             lc:"https://leetcode.com/problems/accounts-merge/",                               diff:"Medium", key:"Union emails, group by root, sort each group" },
      { id:"r5_14", name:"Graph Valid Tree",                           lc:"https://leetcode.com/problems/graph-valid-tree/",                             diff:"Medium", key:"n-1 edges + no cycle = valid tree" },
      { id:"r5_15", name:"Similar String Groups",                      lc:"https://leetcode.com/problems/similar-string-groups/",                        diff:"Hard",   key:"Union similar pairs, count components" },
    ]},
    { id:"r5_dijkstra", label:"Dijkstra", icon:"🗺️", questions:[
      { id:"r5_16", name:"Network Delay Time",                         lc:"https://leetcode.com/problems/network-delay-time/",                           diff:"Medium", key:"Dijkstra from k, return max dist to all nodes" },
      { id:"r5_17", name:"Cheapest Flights Within K Stops",            lc:"https://leetcode.com/problems/cheapest-flights-within-k-stops/",              diff:"Medium", key:"Modified Dijkstra with stop count" },
      { id:"r5_18", name:"Path With Minimum Effort",                   lc:"https://leetcode.com/problems/path-with-minimum-effort/",                     diff:"Medium", key:"Dijkstra: minimize max absolute difference" },
      { id:"r5_19", name:"Swim in Rising Water",                       lc:"https://leetcode.com/problems/swim-in-rising-water/",                         diff:"Hard",   key:"Min-heap BFS: cost = max elevation on path" },
      { id:"r5_20", name:"Minimum Cost to Connect All Points",         lc:"https://leetcode.com/problems/min-cost-to-connect-all-points/",               diff:"Medium", key:"Prim's or Kruskal's MST with Manhattan dist" },
    ]},
    { id:"r5_hardgraph", label:"Hard Graph", icon:"💀", questions:[
      { id:"r5_21", name:"Alien Dictionary",                           lc:"https://leetcode.com/problems/alien-dictionary/",                             diff:"Hard",   key:"Build char order graph, topological sort" },
      { id:"r5_22", name:"Reconstruct Itinerary",                      lc:"https://leetcode.com/problems/reconstruct-itinerary/",                        diff:"Hard",   key:"Hierholzer's: Eulerian path DFS, prepend" },
      { id:"r5_23", name:"Critical Connections in a Network",          lc:"https://leetcode.com/problems/critical-connections-in-a-network/",            diff:"Hard",   key:"Tarjan's bridge finding: low[v] > disc[u]" },
      { id:"r5_24", name:"Word Ladder II",                             lc:"https://leetcode.com/problems/word-ladder-ii/",                               diff:"Hard",   key:"BFS to build level graph, DFS to collect paths" },
      { id:"r5_25", name:"Bus Routes",                                 lc:"https://leetcode.com/problems/bus-routes/",                                   diff:"Hard",   key:"BFS on routes not stops, minimize transfers" },
    ]},
    { id:"r5_final", label:"Final Challenge", icon:"🏆", questions:[
      { id:"r5_26", name:"Sliding Window Median",                      lc:"https://leetcode.com/problems/sliding-window-median/",                        diff:"Hard",   key:"Two heaps (max + min), balance on slide" },
      { id:"r5_27", name:"Largest Rectangle in Histogram",             lc:"https://leetcode.com/problems/largest-rectangle-in-histogram/",               diff:"Hard",   key:"Monotonic stack: pop when shorter bar found" },
      { id:"r5_28", name:"Trapping Rain Water II",                     lc:"https://leetcode.com/problems/trapping-rain-water-ii/",                       diff:"Hard",   key:"3D BFS with min-heap from borders inward" },
      { id:"r5_29", name:"Maximal Rectangle",                          lc:"https://leetcode.com/problems/maximal-rectangle/",                            diff:"Hard",   key:"Build histogram per row, apply largest rect" },
      { id:"r5_30", name:"Serialize and Deserialize Binary Tree",      lc:"https://leetcode.com/problems/serialize-and-deserialize-binary-tree/",        diff:"Hard",   key:"BFS/DFS encode with null markers, decode back" },
    ]},
  ]},
];

// ─────────────────────────────────────────────
// SHARED: NOTES COMPONENT
// ─────────────────────────────────────────────
function NoteBox({ qId, color, notesStore, setNotesStore }) {
  const [open, setOpen]   = useState(false);
  const [draft, setDraft] = useState(notesStore[qId] || "");
  const [saved, setSaved] = useState(false);

  const save = () => {
    const updated = { ...notesStore, [qId]: draft };
    setNotesStore(updated);
    try { localStorage.setItem(NOTES_KEY, JSON.stringify(updated)); } catch {}
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  const hasNote = !!notesStore[qId];

  return (
    <div style={{ marginTop: 4 }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          background: "none", border: "none", padding: 0, cursor: "pointer",
          fontFamily: "inherit", fontSize: 10,
          color: open ? color : hasNote ? color : "#3A3A4E",
          display: "flex", alignItems: "center", gap: 4,
          transition: "color 0.15s",
        }}
      >
        <span style={{ fontSize: 9 }}>{open ? "▲" : "▼"}</span>
        {hasNote && !open ? "📝 View note" : open ? "Close notes" : "Add notes"}
      </button>

      {open && (
        <div style={{ marginTop: 5 }}>
          <textarea
            value={draft}
            onChange={e => setDraft(e.target.value)}
            placeholder="Write your approach, gotchas, time complexity..."
            style={{
              width: "100%", minHeight: 64, resize: "vertical",
              background: "#0A0A14", border: `1px solid ${color}44`,
              borderRadius: 6, color: "#C8D3F5", fontSize: 11,
              fontFamily: "'Courier New', monospace", padding: "7px 9px",
              outline: "none", boxSizing: "border-box", lineHeight: 1.6,
            }}
            onFocus={e => e.target.style.borderColor = color}
            onBlur={e => e.target.style.borderColor = `${color}44`}
          />
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
            <button
              onClick={save}
              style={{
                padding: "4px 12px", borderRadius: 5, border: "none",
                background: color, color: "#fff", fontSize: 10,
                fontFamily: "inherit", fontWeight: 700, cursor: "pointer",
              }}
            >
              {saved ? "✓ Saved!" : "Save"}
            </button>
            {draft && (
              <button
                onClick={() => { setDraft(""); const u = { ...notesStore }; delete u[qId]; setNotesStore(u); try { localStorage.setItem(NOTES_KEY, JSON.stringify(u)); } catch {} }}
                style={{ background: "none", border: "none", color: "#444", fontSize: 10, cursor: "pointer", fontFamily: "inherit" }}
              >
                Clear
              </button>
            )}
            {hasNote && <span style={{ fontSize: 10, color: "#444" }}>Last saved ✓</span>}
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// ARRAY MASTERY SCREEN
// ─────────────────────────────────────────────
function ArrayMastery() {
  const [active, setActive]             = useState(null);
  const [expandedConcept, setExpandedConcept] = useState(null);
  const [tab, setTab]                   = useState("topics");
  const activeTopic = topics.find(t => t.id === active);

  return (
    <div style={{ minHeight:"100vh", background:"#0A0A0F", color:"#E8E8F0", fontFamily:"'Courier New', monospace" }}>
      <div style={{ background:"linear-gradient(135deg,#0A0A0F 0%,#1A0A2E 50%,#0A1A0F 100%)", borderBottom:"1px solid #2A2A3E", padding:"28px 24px 20px", textAlign:"center" }}>
        <div style={{ fontSize:11, letterSpacing:5, color:"#6366F1", marginBottom:6, textTransform:"uppercase" }}>DSA Mastery Map</div>
        <h2 style={{ margin:0, fontSize:"clamp(22px,5vw,40px)", fontWeight:900, background:"linear-gradient(135deg,#fff,#A78BFA,#EC4899)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
          ARRAY COMPLETE
        </h2>
        <p style={{ color:"#666", marginTop:6, fontSize:13 }}>Every concept. Every pattern.</p>
      </div>

      <div style={{ display:"flex", borderBottom:"1px solid #2A2A3E", background:"#0D0D15" }}>
        {[["topics","📚 Topics"],["complexity","⏱ Complexity"],["roadmap","🗺 Roadmap"]].map(([key,label]) => (
          <button key={key} onClick={() => { setTab(key); setActive(null); }} style={{
            flex:1, padding:"13px 8px", background:"none", border:"none",
            borderBottom: tab===key ? "2px solid #6366F1" : "2px solid transparent",
            color: tab===key ? "#A78BFA" : "#555", cursor:"pointer", fontSize:12, fontFamily:"inherit", fontWeight:600,
          }}>{label}</button>
        ))}
      </div>

      <div style={{ padding:"20px", maxWidth:860, margin:"0 auto" }}>
        {tab === "topics" && (
          <>
            {!active && (
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(150px,1fr))", gap:10 }}>
                {topics.map(t => (
                  <button key={t.id} onClick={() => { setActive(t.id); setExpandedConcept(null); }} style={{
                    background:"#13131F", border:`1px solid ${t.color}33`, borderRadius:12, padding:"18px 14px",
                    cursor:"pointer", textAlign:"left", transition:"all 0.2s", fontFamily:"inherit",
                  }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor=t.color; e.currentTarget.style.background=`${t.color}11`; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor=`${t.color}33`; e.currentTarget.style.background="#13131F"; }}
                  >
                    <div style={{ fontSize:26, marginBottom:6 }}>{t.emoji}</div>
                    <div style={{ color:t.color, fontWeight:700, fontSize:11 }}>{t.title}</div>
                    <div style={{ color:"#444", fontSize:10, marginTop:3 }}>{t.concepts.length} concepts</div>
                  </button>
                ))}
              </div>
            )}
            {active && activeTopic && (
              <div>
                <button onClick={() => setActive(null)} style={{ background:"none", border:"1px solid #2A2A3E", borderRadius:8, color:"#777", padding:"7px 14px", cursor:"pointer", fontFamily:"inherit", fontSize:12, marginBottom:18 }}>← Back</button>
                <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:20 }}>
                  <span style={{ fontSize:30 }}>{activeTopic.emoji}</span>
                  <h3 style={{ margin:0, color:activeTopic.color, fontSize:20, fontWeight:900 }}>{activeTopic.title}</h3>
                </div>
                {activeTopic.concepts.map((c, i) => (
                  <div key={i} style={{ background:"#13131F", border:`1px solid ${expandedConcept===i ? activeTopic.color : "#2A2A3E"}`, borderRadius:10, overflow:"hidden", marginBottom:8 }}>
                    <button onClick={() => setExpandedConcept(expandedConcept===i ? null : i)} style={{ width:"100%", background:"none", border:"none", padding:"14px 18px", cursor:"pointer", textAlign:"left", display:"flex", justifyContent:"space-between", alignItems:"flex-start", fontFamily:"inherit" }}>
                      <div>
                        <div style={{ color:"#E8E8F0", fontWeight:700, fontSize:14 }}>{c.name}</div>
                        <div style={{ color:"#666", fontSize:12, marginTop:3 }}>{c.desc}</div>
                      </div>
                      <span style={{ color:activeTopic.color, fontSize:16, marginLeft:10, flexShrink:0 }}>{expandedConcept===i?"▲":"▼"}</span>
                    </button>
                    {expandedConcept===i && (
                      <div style={{ borderTop:`1px solid ${activeTopic.color}33`, background:"#0D0D15", padding:"14px 18px" }}>
                        <div style={{ fontSize:10, color:activeTopic.color, letterSpacing:2, marginBottom:8, textTransform:"uppercase" }}>Code Template</div>
                        <pre style={{ margin:0, fontSize:12, lineHeight:1.7, color:"#C8D3F5", whiteSpace:"pre-wrap" }}>{c.code}</pre>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {tab === "complexity" && (
          <div>
            <div style={{ overflowX:"auto" }}>
              <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
                <thead>
                  <tr style={{ borderBottom:"1px solid #2A2A3E" }}>
                    {["Operation","Time","Space","Note"].map(h => (
                      <th key={h} style={{ padding:"10px 14px", textAlign:"left", color:"#6366F1", fontSize:10, letterSpacing:2, textTransform:"uppercase" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {complexityData.map((row,i) => (
                    <tr key={i} style={{ borderBottom:"1px solid #1A1A2E", background: i%2===0?"#13131F":"transparent" }}>
                      <td style={{ padding:"10px 14px", color:"#E8E8F0" }}>{row.op}</td>
                      <td style={{ padding:"10px 14px", color: row.time.includes("1)") ? "#10B981" : row.time.includes("log") ? "#F59E0B" : "#EC4899", fontWeight:700 }}>{row.time}</td>
                      <td style={{ padding:"10px 14px", color: row.space==="O(1)"?"#10B981":"#F59E0B", fontWeight:700 }}>{row.space}</td>
                      <td style={{ padding:"10px 14px", color:"#555", fontSize:11 }}>{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ marginTop:20, background:"#13131F", border:"1px solid #F59E0B33", borderRadius:12, padding:"14px 18px" }}>
              <div style={{ color:"#F59E0B", fontWeight:700, marginBottom:8 }}>⚡ Rule of Thumb</div>
              {[["🟢","O(1) — constant, best possible"],["🟡","O(log n) — binary search territory"],["🟠","O(n) — linear scan, usually fine"],["🔴","O(n²) — avoid for large inputs"]].map(([e,t])=>(
                <div key={t} style={{ color:"#888", fontSize:12, marginBottom:4 }}>{e} {t}</div>
              ))}
            </div>
          </div>
        )}

        {tab === "roadmap" && (
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {masteryRoadmap.map((item,i) => (
              <div key={i} style={{ display:"flex", alignItems:"center", gap:12, background: item.done?"#0D1F0D":"#13131F", border:`1px solid ${item.done?"#10B98133":"#2A2A3E"}`, borderRadius:10, padding:"12px 16px" }}>
                <div style={{ width:26, height:26, borderRadius:"50%", flexShrink:0, background: item.done?"#10B981":"#2A2A3E", display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, color: item.done?"#fff":"#555", fontWeight:700 }}>
                  {item.done?"✓":i+1}
                </div>
                <div style={{ color: item.done?"#10B981": i===4?"#F59E0B":"#666", fontWeight: item.done||i===4?700:400, fontSize:13 }}>
                  {item.topic}
                  {i===4 && <span style={{ fontSize:10, marginLeft:8, color:"#F59E0B", background:"#F59E0B22", padding:"2px 8px", borderRadius:4 }}>NEXT UP</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// ARRAYS & STRINGS QUESTION TRACKER
// ─────────────────────────────────────────────
function QuestionTracker({ notesStore, setNotesStore }) {
  const [solved, setSolved] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); } catch { return {}; } });
  const [filter, setFilter] = useState("all");
  const [expanded, setExpanded] = useState({});
  const [showKey, setShowKey] = useState({});

  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(solved)); } catch {} }, [solved]);

  const toggle        = id => setSolved(p => ({ ...p, [id]: !p[id] }));
  const toggleSection = id => setExpanded(p => ({ ...p, [id]: !p[id] }));
  const toggleKey     = id => setShowKey(p => ({ ...p, [id]: !p[id] }));

  const allQ       = trackerData.flatMap(s => s.questions);
  const totalSolved = allQ.filter(q => solved[q.id]).length;
  const totalQ     = allQ.length;
  const pct        = Math.round((totalSolved / totalQ) * 100);
  const filtered   = filter === "all" ? trackerData : trackerData.filter(s => s.type === filter);

  return (
    <div style={{ minHeight:"100vh", background:"#080810", color:"#E2E2F0", fontFamily:"'Courier New',monospace" }}>
      <div style={{ background:"#0C0C18", borderBottom:"1px solid #1E1E30", padding:"20px" }}>
        <div style={{ maxWidth:820, margin:"0 auto" }}>
          <div style={{ fontSize:10, color:"#6366F1", letterSpacing:4, marginBottom:4 }}>EXIT STRATEGY</div>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", flexWrap:"wrap", gap:12 }}>
            <div>
              <h2 style={{ margin:0, fontSize:"clamp(16px,4vw,26px)", fontWeight:900, color:"#fff" }}>
                Arrays & Strings <span style={{ color:"#6366F1" }}>Checkpoint</span>
              </h2>
              <p style={{ margin:"4px 0 0", color:"#444", fontSize:12 }}>Solve these → move on. {totalSolved}/{totalQ} done</p>
            </div>
            <div style={{ position:"relative", width:64, height:64, flexShrink:0 }}>
              <svg width="64" height="64" style={{ transform:"rotate(-90deg)" }}>
                <circle cx="32" cy="32" r="24" fill="none" stroke="#1E1E30" strokeWidth="5"/>
                <circle cx="32" cy="32" r="24" fill="none" stroke="#6366F1" strokeWidth="5"
                  strokeDasharray={`${2*Math.PI*24}`} strokeDashoffset={`${2*Math.PI*24*(1-pct/100)}`}
                  strokeLinecap="round" style={{ transition:"stroke-dashoffset 0.5s" }}/>
              </svg>
              <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:900, color:"#A5B4FC" }}>{pct}%</div>
            </div>
          </div>
          <div style={{ marginTop:12, background:"#1E1E30", borderRadius:4, height:3, overflow:"hidden" }}>
            <div style={{ height:"100%", width:`${pct}%`, background:"linear-gradient(90deg,#6366F1,#EC4899)", transition:"width 0.4s" }}/>
          </div>
          <div style={{ display:"flex", gap:8, marginTop:12, flexWrap:"wrap" }}>
            {[["all","All"],["arrays","🔢 Arrays"],["strings","📝 Strings"]].map(([key,label]) => (
              <button key={key} onClick={() => setFilter(key)} style={{
                padding:"5px 12px", borderRadius:16, border:"none", cursor:"pointer",
                fontFamily:"inherit", fontSize:11, fontWeight:600,
                background: filter===key?"#6366F1":"#1E1E30",
                color: filter===key?"#fff":"#666",
              }}>{label}</button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth:820, margin:"0 auto", padding:"16px 20px" }}>
        {filtered.map(section => {
          const done    = section.questions.filter(q => solved[q.id]).length;
          const total   = section.questions.length;
          const sPct    = Math.round((done/total)*100);
          const isOpen  = expanded[section.id] !== false;
          const allDone = done === total;

          return (
            <div key={section.id} style={{ marginBottom:10, border:`1px solid ${allDone?section.color+"55":"#1E1E30"}`, borderRadius:12, overflow:"hidden", background: allDone?`${section.color}08`:"#0C0C18" }}>
              <button onClick={() => toggleSection(section.id)} style={{ width:"100%", background:"none", border:"none", cursor:"pointer", padding:"14px 16px", display:"flex", alignItems:"center", gap:10, textAlign:"left", fontFamily:"inherit" }}>
                <span style={{ fontSize:20 }}>{section.icon}</span>
                <div style={{ flex:1 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                    <span style={{ fontWeight:800, fontSize:14, color:section.color }}>{section.label}</span>
                    <span style={{ fontSize:9, padding:"2px 7px", borderRadius:8, background: section.type==="arrays"?"#1E3A5F":"#1F2D1F", color: section.type==="arrays"?"#60A5FA":"#86EFAC" }}>{section.type.toUpperCase()}</span>
                    {allDone && <span style={{ fontSize:10, color:"#22C55E" }}>✓ DONE</span>}
                  </div>
                  <div style={{ display:"flex", alignItems:"center", gap:8, marginTop:4 }}>
                    <div style={{ width:80, height:2, background:"#1E1E30", borderRadius:2 }}>
                      <div style={{ height:"100%", width:`${sPct}%`, background:section.color, borderRadius:2, transition:"width 0.3s" }}/>
                    </div>
                    <span style={{ fontSize:10, color:"#444" }}>{done}/{total}</span>
                  </div>
                </div>
                <span style={{ color:"#333", fontSize:11 }}>{isOpen?"▲":"▼"}</span>
              </button>

              {isOpen && (
                <div style={{ padding:"0 16px 14px" }}>
                  <div style={{ background:`${section.color}11`, border:`1px solid ${section.color}22`, borderLeft:`3px solid ${section.color}`, borderRadius:8, padding:"9px 12px", marginBottom:12, fontSize:11, color:"#777" }}>
                    💡 {section.why}
                  </div>
                  {section.questions.map(q => (
                    <div key={q.id} style={{ display:"flex", alignItems:"flex-start", gap:10, padding:"9px 0", borderBottom:"1px solid #14141E" }}>
                      <button onClick={() => toggle(q.id)} style={{ width:20, height:20, borderRadius:5, border:`2px solid ${solved[q.id]?section.color:"#2A2A3E"}`, background: solved[q.id]?section.color:"none", cursor:"pointer", flexShrink:0, marginTop:2, display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, color:"#fff", transition:"all 0.15s" }}>
                        {solved[q.id]?"✓":""}
                      </button>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                          <a href={q.lc} target="_blank" rel="noreferrer" style={{ color: solved[q.id]?"#444":"#D4D4F0", fontWeight:600, fontSize:13, textDecoration:"none", textDecorationLine: solved[q.id]?"line-through":"none" }}
                            onMouseEnter={e => e.currentTarget.style.color=section.color}
                            onMouseLeave={e => e.currentTarget.style.color=solved[q.id]?"#444":"#D4D4F0"}
                          >{q.name} ↗</a>
                          <span style={{ fontSize:10, color:DIFF_COLOR[q.difficulty], fontWeight:700 }}>{q.difficulty}</span>
                        </div>
                        <div style={{ display:"flex", gap:12, alignItems:"center", marginTop:2, flexWrap:"wrap" }}>
                          <button onClick={() => toggleKey(q.id)} style={{ background:"none", border:"none", padding:0, cursor:"pointer", color: showKey[q.id]?section.color:"#333", fontSize:10, fontFamily:"inherit" }}>
                            🔑 {showKey[q.id]?"hide hint":"show key insight"}
                          </button>
                        </div>
                        {showKey[q.id] && (
                          <div style={{ marginTop:5, padding:"7px 10px", background:"#13131F", borderLeft:`3px solid ${section.color}`, borderRadius:"0 6px 6px 0", fontSize:11, color:"#777" }}>
                            {q.key}
                          </div>
                        )}
                        <NoteBox qId={q.id} color={section.color} notesStore={notesStore} setNotesStore={setNotesStore} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        <div style={{ marginTop:20, padding:"18px", background:"#0C0C18", border:"1px solid #1E1E30", borderRadius:12, textAlign:"center" }}>
          <div style={{ fontSize:26, marginBottom:6 }}>{pct===100?"🎉":pct>50?"🔥":"💪"}</div>
          <div style={{ color:"#6366F1", fontWeight:800, fontSize:14, marginBottom:4 }}>
            {pct===100?"DONE. GO BUILD SOMETHING ELSE.":pct>50?"Past halfway. Keep going.":"Every checkbox = one step closer to freedom."}
          </div>
          <div style={{ color:"#333", fontSize:11 }}>Finish these {totalQ} questions → move to Linked Lists, Stack & Queue, Trees</div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// 150 ROADMAP TRACKER
// ─────────────────────────────────────────────
function RoadmapTracker({ notesStore, setNotesStore }) {
  const [solved, setSolved]     = useState(() => { try { return JSON.parse(localStorage.getItem(ROADMAP_KEY) || "{}"); } catch { return {}; } });
  const [activePhase, setActivePhase] = useState(1);
  const [expanded, setExpanded] = useState({});
  const [showKey, setShowKey]   = useState({});

  useEffect(() => { try { localStorage.setItem(ROADMAP_KEY, JSON.stringify(solved)); } catch {} }, [solved]);

  const toggle        = id => setSolved(p => ({ ...p, [id]: !p[id] }));
  const toggleSection = id => setExpanded(p => ({ ...p, [id]: !p[id] }));
  const toggleKey     = id => setShowKey(p => ({ ...p, [id]: !p[id] }));

  const allQ       = roadmapData.flatMap(ph => ph.sections.flatMap(s => s.questions));
  const totalSolved = allQ.filter(q => solved[q.id]).length;
  const totalQ     = allQ.length;
  const overallPct = Math.round((totalSolved / totalQ) * 100);

  const currentPhaseData = roadmapData.find(p => p.phase === activePhase);
  const phaseMeta        = PHASE_META.find(p => p.id === activePhase);

  const phaseQ = (phId) => roadmapData.find(p => p.phase === phId)?.sections.flatMap(s => s.questions) || [];

  return (
    <div style={{ minHeight:"100vh", background:"#080810", color:"#E2E2F0", fontFamily:"'Courier New',monospace" }}>

      {/* Header */}
      <div style={{ background:"#0C0C18", borderBottom:"1px solid #1E1E30", padding:"20px" }}>
        <div style={{ maxWidth:860, margin:"0 auto" }}>
          <div style={{ fontSize:10, color:"#EC4899", letterSpacing:4, marginBottom:4 }}>150 PROBLEM ROADMAP</div>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", flexWrap:"wrap", gap:12 }}>
            <div>
              <h2 style={{ margin:0, fontSize:"clamp(16px,4vw,26px)", fontWeight:900, color:"#fff" }}>
                Interview <span style={{ color:"#EC4899" }}>Roadmap</span>
              </h2>
              <p style={{ margin:"4px 0 0", color:"#444", fontSize:12 }}>
                Complete all 5 phases → Target Google, Amazon, Microsoft
              </p>
            </div>
            <div style={{ position:"relative", width:64, height:64, flexShrink:0 }}>
              <svg width="64" height="64" style={{ transform:"rotate(-90deg)" }}>
                <circle cx="32" cy="32" r="24" fill="none" stroke="#1E1E30" strokeWidth="5"/>
                <circle cx="32" cy="32" r="24" fill="none" stroke="#EC4899" strokeWidth="5"
                  strokeDasharray={`${2*Math.PI*24}`} strokeDashoffset={`${2*Math.PI*24*(1-overallPct/100)}`}
                  strokeLinecap="round" style={{ transition:"stroke-dashoffset 0.5s" }}/>
              </svg>
              <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:900, color:"#F9A8D4" }}>{overallPct}%</div>
            </div>
          </div>
          <div style={{ marginTop:12, background:"#1E1E30", borderRadius:4, height:3, overflow:"hidden" }}>
            <div style={{ height:"100%", width:`${overallPct}%`, background:"linear-gradient(90deg,#F97316,#3B82F6,#22C55E,#A855F7,#EC4899)", transition:"width 0.4s" }}/>
          </div>

          {/* Phase pills */}
          <div style={{ display:"flex", gap:6, marginTop:14, flexWrap:"wrap" }}>
            {PHASE_META.map(ph => {
              const phQs   = phaseQ(ph.id);
              const phDone = phQs.filter(q => solved[q.id]).length;
              const phPct  = Math.round((phDone / phQs.length) * 100);
              const active = activePhase === ph.id;
              return (
                <button key={ph.id} onClick={() => setActivePhase(ph.id)} style={{
                  padding:"6px 12px", borderRadius:20, border:`1.5px solid ${active ? ph.color : ph.color+"44"}`,
                  background: active ? `${ph.color}22` : "transparent",
                  color: active ? ph.color : ph.color+"88",
                  cursor:"pointer", fontFamily:"inherit", fontSize:11, fontWeight:700,
                  display:"flex", alignItems:"center", gap:6, transition:"all 0.15s",
                }}>
                  <span>{ph.emoji}</span>
                  <span>Phase {ph.id}</span>
                  <span style={{ fontSize:10, opacity:0.8 }}>{phDone}/{phQs.length}</span>
                  {phPct === 100 && <span style={{ fontSize:10 }}>✓</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Phase content */}
      <div style={{ maxWidth:860, margin:"0 auto", padding:"16px 20px" }}>

        {/* Phase header */}
        <div style={{ background:`${phaseMeta.color}0D`, border:`1px solid ${phaseMeta.color}33`, borderRadius:12, padding:"14px 18px", marginBottom:16 }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:4 }}>
            <span style={{ fontSize:22 }}>{phaseMeta.emoji}</span>
            <span style={{ color: phaseMeta.color, fontWeight:900, fontSize:16 }}>Phase {phaseMeta.id}: {phaseMeta.title}</span>
          </div>
          <div style={{ color:"#555", fontSize:12 }}>🎯 Goal: {phaseMeta.goal}</div>
        </div>

        {/* Sections */}
        {currentPhaseData?.sections.map(section => {
          const done    = section.questions.filter(q => solved[q.id]).length;
          const total   = section.questions.length;
          const sPct    = Math.round((done/total)*100);
          const isOpen  = expanded[section.id] !== false;
          const allDone = done === total;

          return (
            <div key={section.id} style={{ marginBottom:10, border:`1px solid ${allDone?phaseMeta.color+"55":"#1E1E30"}`, borderRadius:12, overflow:"hidden", background: allDone?`${phaseMeta.color}08`:"#0C0C18" }}>
              <button onClick={() => toggleSection(section.id)} style={{ width:"100%", background:"none", border:"none", cursor:"pointer", padding:"13px 16px", display:"flex", alignItems:"center", gap:10, textAlign:"left", fontFamily:"inherit" }}>
                <span style={{ fontSize:18 }}>{section.icon}</span>
                <div style={{ flex:1 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                    <span style={{ fontWeight:800, fontSize:13, color: phaseMeta.color }}>{section.label}</span>
                    {allDone && <span style={{ fontSize:10, color:"#22C55E" }}>✓ DONE</span>}
                  </div>
                  <div style={{ display:"flex", alignItems:"center", gap:8, marginTop:4 }}>
                    <div style={{ width:80, height:2, background:"#1E1E30", borderRadius:2 }}>
                      <div style={{ height:"100%", width:`${sPct}%`, background:phaseMeta.color, borderRadius:2, transition:"width 0.3s" }}/>
                    </div>
                    <span style={{ fontSize:10, color:"#444" }}>{done}/{total}</span>
                  </div>
                </div>
                <span style={{ color:"#333", fontSize:11 }}>{isOpen?"▲":"▼"}</span>
              </button>

              {isOpen && (
                <div style={{ padding:"0 16px 14px" }}>
                  {section.questions.map((q, qi) => (
                    <div key={q.id} style={{ display:"flex", alignItems:"flex-start", gap:10, padding:"9px 0", borderBottom: qi < section.questions.length-1 ? "1px solid #14141E" : "none" }}>
                      <button onClick={() => toggle(q.id)} style={{ width:20, height:20, borderRadius:5, border:`2px solid ${solved[q.id]?phaseMeta.color:"#2A2A3E"}`, background: solved[q.id]?phaseMeta.color:"none", cursor:"pointer", flexShrink:0, marginTop:2, display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, color:"#fff", transition:"all 0.15s" }}>
                        {solved[q.id]?"✓":""}
                      </button>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                          <a href={q.lc} target="_blank" rel="noreferrer" style={{ color: solved[q.id]?"#444":"#D4D4F0", fontWeight:600, fontSize:13, textDecoration:"none", textDecorationLine: solved[q.id]?"line-through":"none" }}
                            onMouseEnter={e => e.currentTarget.style.color=phaseMeta.color}
                            onMouseLeave={e => e.currentTarget.style.color=solved[q.id]?"#444":"#D4D4F0"}
                          >{q.name} ↗</a>
                          <span style={{ fontSize:10, color:DIFF_COLOR[q.diff], fontWeight:700 }}>{q.diff}</span>
                        </div>
                        <button onClick={() => toggleKey(q.id)} style={{ background:"none", border:"none", padding:0, cursor:"pointer", color: showKey[q.id]?phaseMeta.color:"#333", fontSize:10, fontFamily:"inherit", marginTop:2 }}>
                          🔑 {showKey[q.id]?"hide hint":"show key insight"}
                        </button>
                        {showKey[q.id] && (
                          <div style={{ marginTop:5, padding:"7px 10px", background:"#13131F", borderLeft:`3px solid ${phaseMeta.color}`, borderRadius:"0 6px 6px 0", fontSize:11, color:"#777" }}>
                            {q.key}
                          </div>
                        )}
                        <NoteBox qId={q.id} color={phaseMeta.color} notesStore={notesStore} setNotesStore={setNotesStore} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {/* Bottom target card */}
        <div style={{ marginTop:20, padding:"18px", background:"#0C0C18", border:"1px solid #1E1E30", borderRadius:12 }}>
          <div style={{ color:"#EC4899", fontWeight:900, fontSize:13, marginBottom:8 }}>🎯 Finish all 150 → Unlock these targets</div>
          <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
            {["Google","Amazon","Microsoft","Uber","Atlassian"].map(c => (
              <span key={c} style={{ padding:"4px 10px", borderRadius:12, background:"#1E1E30", color:"#777", fontSize:11, fontWeight:700 }}>{c}</span>
            ))}
          </div>
          <div style={{ marginTop:10, color:"#333", fontSize:11 }}>Your total after 150: ~250 high quality problems solved.</div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// ROOT APP
// ─────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("mastery");
  const [notesStore, setNotesStore] = useState(() => {
    try { return JSON.parse(localStorage.getItem(NOTES_KEY) || "{}"); } catch { return {}; }
  });

  const NAV = [
    ["mastery",  "📚 Array Mastery"],
    ["tracker",  "✅ Arrays & Strings"],
    ["roadmap",  "🚀 150 Roadmap"],
  ];

  return (
    <div style={{ fontFamily:"'Courier New',monospace" }}>
      <div style={{ background:"#05050D", borderBottom:"2px solid #1A1A2E", display:"flex", alignItems:"center", padding:"0 20px", position:"sticky", top:0, zIndex:100 }}>
        <div style={{ fontSize:13, fontWeight:900, color:"#6366F1", padding:"14px 0", marginRight:24, whiteSpace:"nowrap" }}>🧠 DSA Hub</div>
        <div style={{ display:"flex", flex:1, overflowX:"auto" }}>
          {NAV.map(([key,label]) => (
            <button key={key} onClick={() => setPage(key)} style={{
              padding:"14px 16px", background:"none", border:"none",
              borderBottom: page===key?"2px solid #6366F1":"2px solid transparent",
              color: page===key?"#A78BFA":"#555",
              cursor:"pointer", fontFamily:"inherit", fontSize:12, fontWeight:700,
              transition:"all 0.15s", marginBottom:"-2px", whiteSpace:"nowrap",
            }}>{label}</button>
          ))}
        </div>
      </div>

      {page === "mastery"  && <ArrayMastery />}
      {page === "tracker"  && <QuestionTracker notesStore={notesStore} setNotesStore={setNotesStore} />}
      {page === "roadmap"  && <RoadmapTracker  notesStore={notesStore} setNotesStore={setNotesStore} />}
    </div>
  );
}