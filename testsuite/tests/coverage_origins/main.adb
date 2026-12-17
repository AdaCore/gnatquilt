with Ada.Command_Line; use Ada.Command_Line;
with Ada.Text_IO;      use Ada.Text_IO;

procedure Main
is
   X : Integer := Integer'Value (Argument (1));
   Dummy : Integer := 0;
begin

   -- DECISION     covered for X = 1
   -- DECISION not covered for X = 1
   if X = 1 then
      -- STATEMENT     covered for X = 1
      -- STATEMENT not covered for X = 2
      Dummy := X;
   end if;

   -- DECISION partially covered to True for X > 0
   if X > 0 then
      Dummy := X;
   end if;

   -- DECISION not covered for X < 0
   if X < 0 then
      Dummy := X;
   end if;

   -- STATEMENT BLOCKS
   -- FIXME

   if X = 2 then
      declare
         procedure Foo (L,R : Boolean);
         procedure Foo (L,R : Boolean) is
         begin
            -- MCDC     covered for X = 2
            -- MCDC not covered for X = 0 and X = 1
            if L and then R then
               Dummy := X;
            end if;
         end Foo;
      begin
         Foo (False, False);
         Foo (True,  False);
         Foo (False, True);
         Foo (True,  True);
      end;
   end if;

end Main;
