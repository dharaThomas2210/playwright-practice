
import { test, expect } from '@playwright/test';


test.beforeEach(async ({ page }) => {
  await page.goto('/todomvc');
});

test('adds three todos and shows "3 items left"', async ({ page }) => {
 
  const tasks =[
    "Buy milk",
    "Walk the dog",
    "Pay bills"

  ]
const newTodo= page.getByPlaceholder("What needs to be done?")
  for(let i =0;i<tasks.length;i++){

    await newTodo.fill(tasks[i])
    await newTodo.press('Enter');
   
  }

await expect(page.getByTestId('todo-title')).toHaveText(tasks);


await expect(page.getByTestId('todo-count')).toHaveText('3 items left');
  
});

test('"Active" filter hides completed todos', async ({ page }) => {
  const todo=["write love letter","mail love letter"]
  const newTodo = page.getByPlaceholder("What needs to be done?")
  for(let i =0;i<todo.length;i++){
    await newTodo.fill(todo[i])
    await newTodo.press('Enter')
    
  }
  await page.getByTestId('todo-item').first().getByRole('checkbox').check();
  await page.getByRole('link', { name: 'Active' }).click();
  await expect(page.getByTestId('todo-title')).toHaveText(['mail love letter']);


});
