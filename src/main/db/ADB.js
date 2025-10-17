const fs = require("fs"); // 文件系统模块
const sqlite3 = require("sqlite3").verbose(); // SQLite 数据库模块，verbose 开启详细日志
const os = require("os"); // 操作系统模块，用于获取用户主目录
const NODE_ENV = process.env.NODE_ENV; // 当前运行环境变量（开发/生产）

// 导入定义的建表语句、索引语句、表字段变更语句
import { add_tables, add_index, alter_tables } from './Tables';

const userDir = os.homedir(); // 获取当前用户主目录
console.log(userDir); // 输出用户目录以供调试

// 根据运行环境拼接数据库存储目录
const dbFolder = userDir + (NODE_ENV === "development" ? "/easychattest/" : "/easychat/");
const dbPath = dbFolder + "db.sqlite"; // 数据库文件完整路径（未使用）

// 如果数据库目录不存在则创建
if (!fs.existsSync(dbFolder)) {
  fs.mkdirSync(dbFolder);
}

// 连接本地数据库文件
const db = new sqlite3.Database(dbFolder + "local.db");

// 全局表字段映射（用于驼峰转换）
const globalColumnsMap = {};

// ------------------------ 创建表结构 ------------------------
const createTable = () => {
  return new Promise(async (resolve, reject) => {
    // 依次执行建表语句
    for (const item of add_tables) {
      await db.run(item);
    }
    // 依次执行索引语句
    for (const item of add_index) {
      await db.run(item);
    }
    // 遍历需要修改字段的表
    for (const item of alter_tables) {
      const fieldList = await queryAll(`PRAGMA table_info(${item.tableName})`, []);
      const field = fieldList.some(row => row.name == item.field); // 检查字段是否存在
      if (!field) {
        await db.run(item.sql); // 如果字段不存在则执行新增字段语句
      }
    }
    resolve();
  });
}

// ------------------------ 初始化字段映射 ------------------------
const initTableColumnsMap = async () => {
  let sql = `SELECT name FROM sqlite_master WHERE type='table' AND name!='sqlite_sequence'`;
  let tables = await queryAll(sql, []);
  
  // 遍历每张表
  for (let i = 0; i < tables.length; i++) {
    sql = `PRAGMA table_info(${tables[i].name})`; // 获取表字段信息
    let columns = await queryAll(sql, []);
    
    const columnMapItem = {}; // 存储字段名映射
    for (let j = 0; j < columns.length; j++) {
      // 将字段名转为驼峰写法
      columnMapItem[toCamelCase(columns[j].name)] = columns[j].name;
    }

    // 将该表字段映射加入全局映射
    globalColumnsMap[tables[i].name] = columnMapItem;
  }

  console.log(globalColumnsMap); // 输出结果用于调试
}

// ------------------------ 数据库对象转业务对象（字段驼峰化） ------------------------
const convertDbObj2BizObj = (data) => {
  if (!data) return null;
  const bizData = {};
  for (let item in data) {
    bizData[toCamelCase(item)] = data[item];
  }
  return bizData;
}

// ------------------------ 下划线转驼峰命名 ------------------------
const toCamelCase = (str) => {
  return str.replace(/_([a-z])/g, function (match, p1) {
    return String.fromCharCode(p1.charCodeAt(0) - 32); // 将小写转为大写
  });
}

// ------------------------ 查询所有记录（返回数组） ------------------------
/**
 * pendging 进行中
 * resolve 成功回调函数，返回查询结果数组
 * reject 失败回调函数，返回错误信息
 * stmt.finalize() 释放对象
 * stmt.all() 查询所有记录
 */


const queryAll = (sql, params) => {
  console.log(`执行的sql:${sql},params:${params}`);
  return new Promise((resolve, reject) => {
    const stmt = db.prepare(sql);//预处理的sql语句
    stmt.all(params, function (err, row) {//查询所有结果
      //err是错误信息，row是查询结果
      if (err) {
         console.log('查询失败ADB 107:', err); // 记录错误日志
         return resolve([]); // 立即返回
      }
      row.forEach((item, index) => {
        row[index] = convertDbObj2BizObj(item); // 字段名驼峰化
      });
      resolve(row);//返回结果等同result
    });
    stmt.finalize();//释放资源
  });
}

// ------------------------ 查询计数 ------------------------
const queryCount = (sql, params) => {
  return new Promise((resolve, reject) => {//查询单条记录 err接受错误，row接收返回的结果
    const stmt = db.prepare(sql);//预处理的sql语句
    stmt.get(params, function (err, row) {
      if (err) {
        resolve(0);          //出错返回0
      }
      resolve(Array.from(Object.values(row))[0]); // 获取 COUNT(*) 的结果值
    });
    stmt.finalize();
  });
}

// ------------------------ 查询单条记录 ------------------------
const queryOne = (sql, params) => {
  return new Promise((resolve, reject) => {
    const stmt = db.prepare(sql);
    stmt.get(params, function (err, row) {//查询单条记录 err接受错误，row接收返回的结果
      if (err) {
        resolve({});
      }
      resolve(convertDbObj2BizObj(row)); // 字段名驼峰化
      console.log(`执行的sql:${sql},params:${params},row:${JSON.stringify(row)}`);
    });
    stmt.finalize();
  });
}

// ------------------------ 执行 INSERT/UPDATE/DELETE ------------------------
const run = (sql, params) => {
  return new Promise((resolve, reject) => {//reject是失败的回调函数
    const stmt = db.prepare(sql);
    stmt.run(params, function (err) {//执行sql语句 err接受错误
      if (err) {
        // console.error(`执行的sql:${sql},params:${params},执行失败:${err}`);
        reject('操作数据库失败');
        return;
      }
      // console.log(`执行的sql:${sql},params:${params},执行的记录数:${this.changes}`);
      resolve(this.changes); // 返回受影响的行数
    });
    stmt.finalize();
  });
}

// ------------------------ 插入数据（根据字段映射自动匹配字段） ------------------------
const insert = (sqlPrefix, tableName, data) => {
  const columnsMap = globalColumnsMap[tableName]; // 获取字段映射
  const dbColumns = [];//数据库字段
  const params = [];//值

  for (let item in data) {
    // 过滤未定义或无映射的字段
    if (data[item] !== undefined && columnsMap[item] !== undefined) {
      dbColumns.push(columnsMap[item]); // 添加数据库字段名
      const value = typeof data[item] === 'string' 
        ? data[item].replace(/'/g, "''") 
        : data[item];
      params.push(value);
    }
  }
  /**
   * dbColumns数据库字段
   * params值
   * sqlPrefix 前缀
   * tableName 表名
   * dbColumns.join(",") 字段名1,字段名2
   * preper 占位符
   */
  // const preper = "?".repeat(dbColumns.length).split("").join(",");//多个?
  // const sql = `${sqlPrefix} ${tableName}(${dbColumns.join(",")}) VALUES(${preper})`;
  // return run(sql, params);
  const placeholders = params.map(() => '?').join(',');
  const sql = `${sqlPrefix} ${tableName}(${dbColumns.join(',')}) VALUES(${placeholders})`;
  return run(sql, params);
}

const insertOrReplace = (tableName, data) => {//插入或替换
  return insert("insert or replace into", tableName, data)
}

const insertOrIgnore = (tableName, data) => {//插入或忽略
  return insert("insert or ignore into", tableName, data)
}

const update = (tableName, data, paramData) => {//更新
  const columnsMap = globalColumnsMap[tableName];
  const dbColumns = [];
  const params = [];
  const whereColumns = [];

  //set
  for (let item in data) {
      if (data[item] != undefined && columnsMap[item] != undefined) {
          dbColumns.push(`${columnsMap[item]}=?`);
          params.push(data[item]);
      }
  }

  //where
  // for (let item in paramData) {
  //     if (paramData[item]) {
  //        dbColumns.push(`${columnsMap[item]}=?`);

  //         whereColumns.push(`${columnsMap[item]}=?`);
  //     }
  // }
   for (let item in paramData) {
    if (paramData[item] !== undefined && columnsMap[item] !== undefined) {
      whereColumns.push(`${columnsMap[item]}=?`);
      params.push(paramData[item]); // 注意顺序也很重要，参数必须对应
    }
  }
  
  // const sql = `update ${tableName} set ${dbColumns.join(",")} ${whereColumns.length>0 ? 'where ':''}${whereColumns.join(" and ")}`;
    const sql = `UPDATE ${tableName} SET ${dbColumns.join(", ")}${whereColumns.length > 0 ? " WHERE " + whereColumns.join(" AND ") : ""}`;
  return run(sql, params);
}


// ------------------------ 初始化入口函数 ------------------------
const init = async () => {
  db.serialize(async () => {
    await createTable();           // 建表
    await initTableColumnsMap();  // 初始化字段映射
  });
}



init(); // 执行初始化函数

// ------------------------ 导出方法 ------------------------
export {
  run,
  queryAll,
  queryCount,
  queryOne,
  insert,
  insertOrReplace,
  insertOrIgnore,
  update,
  
}
